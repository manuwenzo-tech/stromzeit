/**
 * Typical share of annual PV yield per month in Germany (sums to 100).
 * Based on the usual seasonal profile of south-facing systems.
 */
export const MONTHLY_SHARE = [3, 5, 8, 11, 13, 14, 14, 12, 9, 6, 3, 2] as const;

/** Germany since 2024: plug-in systems may feed in up to 800 W (inverter limit). */
export const INVERTER_LIMIT_W = 800;

export interface SolarInput {
  /** Panel power in watt-peak. */
  wattPeak: number;
  /** Household price in ct/kWh. */
  priceCt: number;
  /** Purchase price of the kit in €. */
  costEur: number;
  /** Specific yield in kWh per kWp and year. Balcony mounts are often steep/shaded. */
  specificYield?: number;
  /** Share of the generated power used directly in the household, 0..1. */
  selfConsumption?: number;
}

export interface SolarEstimate {
  yieldKwh: number;
  savedEurPerYear: number;
  paybackYears: number | null;
  monthlyKwh: number[];
  /** Fraction of peak power cut off by the inverter limit, 0..1. */
  clippedShare: number;
}

export function estimateBalconySolar({
  wattPeak,
  priceCt,
  costEur,
  specificYield = 850,
  selfConsumption = 0.65,
}: SolarInput): SolarEstimate {
  // Panels above the inverter limit still help on cloudy days, so clipping
  // only costs a small part of the extra yield. Model it as 30% of the excess.
  const effectiveWp =
    wattPeak <= INVERTER_LIMIT_W
      ? wattPeak
      : INVERTER_LIMIT_W + (wattPeak - INVERTER_LIMIT_W) * 0.7;
  const yieldKwh = Math.round((effectiveWp / 1000) * specificYield);
  const savedEurPerYear = (yieldKwh * selfConsumption * priceCt) / 100;
  return {
    yieldKwh,
    savedEurPerYear,
    paybackYears: savedEurPerYear > 0 ? costEur / savedEurPerYear : null,
    monthlyKwh: MONTHLY_SHARE.map((s) => (yieldKwh * s) / 100),
    clippedShare: wattPeak > INVERTER_LIMIT_W ? 1 - effectiveWp / wattPeak : 0,
  };
}

/** Rough street price of a plug-in kit in 2026: mounting + inverter + modules. */
export function defaultKitCost(wattPeak: number): number {
  return Math.round((150 + wattPeak * 0.35) / 10) * 10;
}
