export const TIME_ZONE = 'Europe/Berlin';
export const HOUR_MS = 3_600_000;

const partsFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  hourCycle: 'h23',
});

export interface BerlinParts {
  /** Calendar day in Berlin, formatted YYYY-MM-DD. */
  dateKey: string;
  /** Hour of day in Berlin, 0..23. */
  hour: number;
}

/** Calendar date and hour of a timestamp in German local time (handles DST). */
export function berlinParts(ts: number): BerlinParts {
  const parts = partsFormatter.formatToParts(new Date(ts));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '';
  return {
    dateKey: `${get('year')}-${get('month')}-${get('day')}`,
    hour: Number(get('hour')),
  };
}

/** "07:00" style label in German local time. */
export function formatHour(ts: number): string {
  return `${String(berlinParts(ts).hour).padStart(2, '0')}:00`;
}

/** Start of the clock hour that contains `ts`. Berlin offsets are whole hours. */
export function startOfHour(ts: number): number {
  return Math.floor(ts / HOUR_MS) * HOUR_MS;
}

/** Date key of the Berlin day after `dateKey`. */
export function nextDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number) as [number, number, number];
  const next = new Date(Date.UTC(y, m - 1, d + 1));
  return next.toISOString().slice(0, 10);
}

/** Start of the Berlin calendar day that contains `ts`, as epoch ms. */
export function startOfBerlinDay(ts: number): number {
  const { dateKey, hour } = berlinParts(ts);
  let guess = startOfHour(ts) - hour * HOUR_MS;
  // On DST switch days the day has 23 or 25 hours; nudge to local midnight.
  while (berlinParts(guess).dateKey !== dateKey) guess += HOUR_MS;
  while (berlinParts(guess - HOUR_MS).dateKey === dateKey) guess -= HOUR_MS;
  return guess;
}

const clockFormatter = new Intl.DateTimeFormat('de-DE', {
  timeZone: TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** "14:05" in German local time. */
export function formatClock(ts: number): string {
  return clockFormatter.format(new Date(ts));
}
