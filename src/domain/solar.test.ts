import { INVERTER_LIMIT_W, MONTHLY_SHARE, defaultKitCost, estimateBalconySolar } from './solar';

describe('balcony solar estimate', () => {
  it('monthly profile sums to 100 %', () => {
    expect(MONTHLY_SHARE.reduce((a, b) => a + b, 0)).toBe(100);
  });

  it('estimates yield, savings and payback', () => {
    const est = estimateBalconySolar({ wattPeak: 800, priceCt: 35, costEur: 400 });
    expect(est.yieldKwh).toBe(680);
    expect(est.savedEurPerYear).toBeCloseTo(680 * 0.65 * 0.35);
    expect(est.paybackYears).toBeCloseTo(400 / est.savedEurPerYear);
    expect(est.clippedShare).toBe(0);
  });

  it('accounts for the 800 W inverter limit', () => {
    const big = estimateBalconySolar({ wattPeak: 2000, priceCt: 35, costEur: 800 });
    const linear = (2000 / 1000) * 850;
    expect(big.yieldKwh).toBeLessThan(linear);
    expect(big.yieldKwh).toBeGreaterThan((INVERTER_LIMIT_W / 1000) * 850);
    expect(big.clippedShare).toBeGreaterThan(0);
  });

  it('has no payback when power is free', () => {
    expect(
      estimateBalconySolar({ wattPeak: 800, priceCt: 0, costEur: 400 }).paybackYears,
    ).toBeNull();
  });

  it('suggests a plausible kit price', () => {
    expect(defaultKitCost(800)).toBe(430);
  });
});
