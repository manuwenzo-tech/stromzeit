import type { HourSlot, Objective } from './types';

export interface Appliance {
  id: 'wash' | 'dish' | 'car';
  hours: number;
  kwh: number;
}

export const APPLIANCES: readonly Appliance[] = [
  { id: 'wash', hours: 2, kwh: 1.0 },
  { id: 'dish', hours: 3, kwh: 1.2 },
  { id: 'car', hours: 4, kwh: 20 },
];

export interface Window {
  /** Index of the first slot in the input array. */
  index: number;
  start: number;
  hours: number;
  avgPrice: number;
  avgCo2: number | null;
}

function average(values: readonly number[]): number {
  return values.reduce((s, v) => s + v, 0) / values.length;
}

/** The window of `hours` consecutive slots starting at `index`, or null. */
export function windowAt(slots: readonly HourSlot[], index: number, hours: number): Window | null {
  const part = slots.slice(index, index + hours);
  if (index < 0 || part.length < hours || hours < 1) return null;
  const co2s = part.map((s) => s.co2);
  return {
    index,
    start: part[0]!.start,
    hours,
    avgPrice: average(part.map((s) => s.priceEurMwh)),
    avgCo2: co2s.every((c): c is number => c !== null) ? average(co2s) : null,
  };
}

/**
 * Best contiguous window that starts no earlier than the slot containing
 * `from`. Ties go to the earliest window. When optimising for CO₂ without
 * CO₂ data, it falls back to price.
 */
export function findBestWindow(
  slots: readonly HourSlot[],
  hours: number,
  from: number,
  objective: Objective = 'price',
): Window | null {
  const first = slots.findIndex((s) => s.start + 3_600_000 > from);
  if (first === -1) return null;
  let best: Window | null = null;
  for (let i = first; i + hours <= slots.length; i++) {
    const w = windowAt(slots, i, hours);
    if (!w) continue;
    if (!best || score(w, objective) < score(best, objective)) best = w;
  }
  return best;
}

function score(w: Window, objective: Objective): number {
  return objective === 'co2' && w.avgCo2 !== null ? w.avgCo2 : w.avgPrice;
}

export interface PlanResult {
  best: Window;
  now: Window | null;
  /** Money saved vs. starting now, in €, using the given price function. */
  savingEur: number;
  /** Relative CO₂ reduction vs. starting now, 0..1, or null. */
  co2Reduction: number | null;
}

export function planAppliance(
  slots: readonly HourSlot[],
  appliance: Appliance,
  from: number,
  objective: Objective,
  toCt: (eurMwh: number) => number,
): PlanResult | null {
  const best = findBestWindow(slots, appliance.hours, from, objective);
  if (!best) return null;
  const nowIndex = slots.findIndex((s) => s.start + 3_600_000 > from);
  const now = windowAt(slots, nowIndex, appliance.hours);
  const savingEur = now
    ? Math.max(0, ((toCt(now.avgPrice) - toCt(best.avgPrice)) * appliance.kwh) / 100)
    : 0;
  const co2Reduction =
    now && now.avgCo2 && best.avgCo2 !== null ? Math.max(0, 1 - best.avgCo2 / now.avgCo2) : null;
  return { best, now, savingEur, co2Reduction };
}
