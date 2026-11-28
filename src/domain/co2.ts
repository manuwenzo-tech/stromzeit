/**
 * Average direct emissions of the non-wind/solar part of the German mix
 * (lignite, hard coal, gas, biomass, hydro, imports), in g CO₂/kWh.
 * An approximation that keeps the estimate transparent and explainable.
 */
export const RESIDUAL_MIX_INTENSITY = 650;

/** Forecast wind + solar share of the load, clamped to 0..1. */
export function renewableShare(windSolarMwh: number, loadMwh: number): number | null {
  if (!(loadMwh > 0) || windSolarMwh < 0) return null;
  return Math.min(1, windSolarMwh / loadMwh);
}

/** Estimated grid carbon intensity for a given wind + solar share. */
export function estimateCo2(share: number): number {
  return Math.round((1 - share) * RESIDUAL_MIX_INTENSITY);
}
