import { HOUR_MS, berlinParts } from '../domain/time';
import type { Lang } from '../i18n/context';

const pad = (h: number) => String(h).padStart(2, '0');

/** "12–14 Uhr" / "12:00–14:00", prefixed with "morgen"/"tomorrow" when needed. */
export function formatRange(lang: Lang, start: number, hours: number, tomorrow: boolean): string {
  const from = berlinParts(start).hour;
  const to = berlinParts(start + hours * HOUR_MS).hour;
  if (lang === 'de') return `${tomorrow ? 'morgen ' : ''}${pad(from)}–${pad(to)} Uhr`;
  return `${pad(from)}:00–${pad(to)}:00${tomorrow ? ' tomorrow' : ''}`;
}

/** Clips the best window to the visible day; null when it lies on another day. */
export function clampBand(from: number, hours: number, length: number) {
  const start = Math.max(0, from);
  const end = Math.min(length, from + hours);
  return end > start ? { from: start, hours: end - start } : null;
}

/**
 * Maps prices to bar heights in %. Retail prices sit on a ~24 ct base, so
 * scaling from zero would flatten the differences that matter. The axis
 * starts a bit below the cheapest hour instead (or at it, if negative).
 */
export function barScale(values: readonly number[]): (value: number) => number {
  if (values.length === 0) return () => 0;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const floor = min >= 0 ? min * 0.75 : min;
  const span = max - floor || 1;
  return (value) => 8 + 92 * ((value - floor) / span);
}
