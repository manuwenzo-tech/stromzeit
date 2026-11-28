import { berlinParts, formatClock, formatHour, nextDateKey, startOfBerlinDay } from './time';

describe('time helpers (Europe/Berlin)', () => {
  it('converts UTC to German local time in winter (UTC+1)', () => {
    expect(berlinParts(Date.UTC(2026, 10, 28, 14, 30))).toEqual({
      dateKey: '2026-11-28',
      hour: 15,
    });
  });

  it('converts UTC to German local time in summer (UTC+2)', () => {
    expect(berlinParts(Date.UTC(2026, 6, 1, 22, 0))).toEqual({ dateKey: '2026-07-02', hour: 0 });
  });

  it('formats hours and clock times', () => {
    expect(formatHour(Date.UTC(2026, 10, 28, 6, 0))).toBe('07:00');
    expect(formatClock(Date.UTC(2026, 10, 28, 6, 5))).toBe('07:05');
  });

  it('finds local midnight, also on DST switch days', () => {
    expect(startOfBerlinDay(Date.UTC(2026, 10, 28, 14))).toBe(Date.UTC(2026, 10, 27, 23));
    // 29 March 2026: clocks jump from 02:00 to 03:00.
    expect(startOfBerlinDay(Date.UTC(2026, 2, 29, 12))).toBe(Date.UTC(2026, 2, 28, 23));
    // 25 October 2026: clocks fall back from 03:00 to 02:00.
    expect(startOfBerlinDay(Date.UTC(2026, 9, 25, 20))).toBe(Date.UTC(2026, 9, 24, 22));
  });

  it('rolls date keys over month and year ends', () => {
    expect(nextDateKey('2026-11-30')).toBe('2026-12-01');
    expect(nextDateKey('2026-12-31')).toBe('2027-01-01');
  });
});
