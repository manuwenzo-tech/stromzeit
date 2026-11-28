import type { PriceMode } from './types';

/**
 * Rough non-energy part of a German household tariff in ct/kWh, before VAT:
 * grid fees, electricity tax, levies and the supplier margin. It varies by
 * region and supplier, so the app labels consumer prices as an estimate.
 */
export const DEFAULT_SURCHARGE_CT = 20;
export const VAT = 0.19;

/** €/MWh to ct/kWh. */
export function wholesaleCt(eurMwh: number): number {
  return eurMwh / 10;
}

/** Estimated all-in price for a dynamic household tariff, in ct/kWh. */
export function consumerCt(eurMwh: number, surchargeCt = DEFAULT_SURCHARGE_CT): number {
  return (wholesaleCt(eurMwh) + surchargeCt) * (1 + VAT);
}

export function priceCt(eurMwh: number, mode: PriceMode): number {
  return mode === 'consumer' ? consumerCt(eurMwh) : wholesaleCt(eurMwh);
}

export type PriceLevel = 'cheap' | 'mid' | 'pricey';

/**
 * Classify each price relative to the others (lower / middle / upper third).
 * Absolute thresholds break as soon as the market moves, relative ones don't.
 */
export function classifyPrices(prices: readonly number[]): PriceLevel[] {
  if (prices.length === 0) return [];
  const sorted = [...prices].sort((a, b) => a - b);
  const at = (q: number) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]!;
  const low = at(1 / 3);
  const high = at(2 / 3);
  return prices.map((p) => (p < low ? 'cheap' : p >= high && high > low ? 'pricey' : 'mid'));
}
