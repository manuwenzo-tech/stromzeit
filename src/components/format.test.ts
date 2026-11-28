import { barScale, clampBand, formatRange } from './format';

const NOON = Date.UTC(2026, 10, 28, 11); // 12:00 Berlin

describe('formatRange', () => {
  it('formats German and English ranges', () => {
    expect(formatRange('de', NOON, 2, false)).toBe('12–14 Uhr');
    expect(formatRange('de', NOON, 2, true)).toBe('morgen 12–14 Uhr');
    expect(formatRange('en', NOON, 2, true)).toBe('12:00–14:00 tomorrow');
  });
});

describe('clampBand', () => {
  it('clips windows that cross midnight', () => {
    expect(clampBand(22, 4, 24)).toEqual({ from: 22, hours: 2 });
    expect(clampBand(-2, 4, 24)).toEqual({ from: 0, hours: 2 });
    expect(clampBand(30, 2, 24)).toBeNull();
  });
});

describe('barScale', () => {
  it('keeps the cheapest bar visible and the most expensive full height', () => {
    const scale = barScale([30, 40]);
    expect(scale(40)).toBe(100);
    expect(scale(30)).toBeGreaterThan(8);
    expect(barScale([-5, 10])(-5)).toBe(8);
  });
});
