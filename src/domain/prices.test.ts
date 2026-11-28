import { classifyPrices, consumerCt, wholesaleCt } from './prices';

describe('prices', () => {
  it('converts €/MWh to ct/kWh', () => {
    expect(wholesaleCt(100)).toBe(10);
    expect(wholesaleCt(-25)).toBe(-2.5);
  });

  it('adds surcharges and VAT for the retail estimate', () => {
    expect(consumerCt(100, 20)).toBeCloseTo(35.7);
  });

  it('classifies prices into thirds relative to the day', () => {
    const levels = classifyPrices([10, 20, 30, 40, 50, 60]);
    expect(levels).toEqual(['cheap', 'cheap', 'mid', 'mid', 'pricey', 'pricey']);
  });

  it('treats a flat day as all medium', () => {
    expect(classifyPrices([30, 30, 30])).toEqual(['mid', 'mid', 'mid']);
    expect(classifyPrices([])).toEqual([]);
  });
});
