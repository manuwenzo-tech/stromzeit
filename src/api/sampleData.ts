import { estimateCo2 } from '../domain/co2';
import { HOUR_MS } from '../domain/time';
import type { HourSlot } from '../domain/types';

// A realistic German winter weekday: night valley, morning ramp, solar dip
// at noon, evening peak. Prices in €/MWh, shares as wind + solar / load.
const PRICE_PROFILE = [
  92, 85, 80, 78, 77, 82, 98, 128, 141, 118, 96, 72, 58, 54, 60, 79, 104, 136, 162, 154, 132, 118,
  110, 101,
];
const SHARE_PROFILE = [
  0.46, 0.48, 0.5, 0.51, 0.52, 0.5, 0.44, 0.36, 0.33, 0.4, 0.52, 0.63, 0.71, 0.74, 0.72, 0.64, 0.52,
  0.38, 0.29, 0.31, 0.36, 0.4, 0.42, 0.44,
];

/**
 * Deterministic sample data for today and tomorrow, used for the demo mode,
 * tests, and as a fallback when SMARD is unreachable.
 */
export function sampleSlots(dayStart: number, days = 2): HourSlot[] {
  const slots: HourSlot[] = [];
  for (let d = 0; d < days; d++) {
    for (let h = 0; h < 24; h++) {
      const wobble = d === 0 ? 1 : 0.92 + 0.08 * Math.cos(h / 3);
      const share = Math.min(0.95, SHARE_PROFILE[h]! * (d === 0 ? 1 : 1.12));
      slots.push({
        start: dayStart + (d * 24 + h) * HOUR_MS,
        priceEurMwh: Math.round(PRICE_PROFILE[h]! * wobble),
        renewableShare: share,
        co2: estimateCo2(share),
      });
    }
  }
  return slots;
}
