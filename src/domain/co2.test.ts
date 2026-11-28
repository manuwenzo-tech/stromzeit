import { RESIDUAL_MIX_INTENSITY, estimateCo2, renewableShare } from './co2';

describe('co2', () => {
  it('computes the wind + solar share of the load', () => {
    expect(renewableShare(30_000, 60_000)).toBe(0.5);
    expect(renewableShare(80_000, 60_000)).toBe(1);
    expect(renewableShare(10, 0)).toBeNull();
  });

  it('estimates intensity from the share', () => {
    expect(estimateCo2(0)).toBe(RESIDUAL_MIX_INTENSITY);
    expect(estimateCo2(1)).toBe(0);
  });
});
