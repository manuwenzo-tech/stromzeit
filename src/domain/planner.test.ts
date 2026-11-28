import { APPLIANCES, findBestWindow, planAppliance, windowAt } from './planner';
import type { HourSlot } from './types';

const H = 3_600_000;
const T0 = Date.UTC(2026, 10, 28, 0);

function slots(prices: number[], co2?: (number | null)[]): HourSlot[] {
  return prices.map((priceEurMwh, i) => ({
    start: T0 + i * H,
    priceEurMwh,
    renewableShare: null,
    co2: co2 ? (co2[i] ?? null) : null,
  }));
}

describe('findBestWindow', () => {
  it('finds the cheapest contiguous window', () => {
    const best = findBestWindow(slots([50, 40, 10, 20, 60, 5]), 2, T0);
    expect(best).toMatchObject({ index: 2, avgPrice: 15 });
  });

  it('never suggests a start in the past', () => {
    const best = findBestWindow(slots([1, 2, 50, 40, 45]), 2, T0 + 2 * H + 10);
    expect(best?.index).toBe(3);
  });

  it('prefers the earliest window on ties', () => {
    expect(findBestWindow(slots([10, 10, 10, 10]), 2, T0)?.index).toBe(0);
  });

  it('optimises for CO₂ when asked', () => {
    const data = slots([10, 10, 50, 50], [500, 500, 100, 100]);
    expect(findBestWindow(data, 2, T0, 'price')?.index).toBe(0);
    expect(findBestWindow(data, 2, T0, 'co2')?.index).toBe(2);
  });

  it('falls back to price when CO₂ is unknown', () => {
    expect(findBestWindow(slots([30, 10, 20]), 1, T0, 'co2')?.index).toBe(1);
  });

  it('returns null when not enough hours are left', () => {
    expect(findBestWindow(slots([10, 20]), 3, T0)).toBeNull();
    expect(findBestWindow(slots([10, 20]), 1, T0 + 5 * H)).toBeNull();
  });
});

describe('windowAt', () => {
  it('averages CO₂ only when every hour has data', () => {
    expect(windowAt(slots([1, 2], [100, 200]), 0, 2)?.avgCo2).toBe(150);
    expect(windowAt(slots([1, 2], [100, null]), 0, 2)?.avgCo2).toBeNull();
  });
});

describe('planAppliance', () => {
  const car = APPLIANCES.find((a) => a.id === 'car')!;

  it('computes the saving vs. starting now', () => {
    const data = slots(
      [300, 300, 300, 300, 100, 100, 100, 100],
      [400, 400, 400, 400, 200, 200, 200, 200],
    );
    const plan = planAppliance(data, car, T0, 'price', (p) => p / 10)!;
    expect(plan.best.index).toBe(4);
    // 20 kWh × (30 − 10) ct = 4 €
    expect(plan.savingEur).toBeCloseTo(4);
    expect(plan.co2Reduction).toBeCloseTo(0.5);
  });

  it('reports no saving when now is already best', () => {
    const plan = planAppliance(slots([1, 1, 1, 1, 9]), car, T0, 'price', (p) => p)!;
    expect(plan.savingEur).toBe(0);
  });
});
