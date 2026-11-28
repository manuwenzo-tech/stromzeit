import { estimateCo2, renewableShare } from '../domain/co2';
import type { HourSlot } from '../domain/types';

/**
 * Client for the public SMARD chart API of the Bundesnetzagentur.
 * Docs: https://smard.api.bund.dev
 *
 * Data comes in weekly chunks: `index_hour.json` lists the chunk timestamps,
 * and each chunk holds `[timestamp, value | null]` pairs.
 */
export const FILTERS = {
  /** Day-ahead price Germany/Luxembourg, €/MWh. */
  price: { id: 4169, region: 'DE-LU' },
  /** Forecast generation wind + photovoltaics, MWh. */
  windSolarForecast: { id: 5097, region: 'DE' },
  /** Forecast grid load (consumption), MWh. */
  loadForecast: { id: 411, region: 'DE' },
} as const;

type Filter = (typeof FILTERS)[keyof typeof FILTERS];

export const SMARD_BASE = import.meta.env.VITE_SMARD_BASE ?? '/smard';

interface IndexResponse {
  timestamps: number[];
}
interface ChunkResponse {
  series: [number, number | null][];
}

export class SmardError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'SmardError';
  }
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new SmardError(`SMARD request failed: ${res.status}`, res.status);
  return (await res.json()) as T;
}

/**
 * Loads the two newest weekly chunks of a series, so a request on Monday
 * morning still sees Sunday, and merges them into one map.
 */
export async function fetchSeries(
  filter: Filter,
  signal?: AbortSignal,
  base = SMARD_BASE,
): Promise<Map<number, number>> {
  const { id, region } = filter;
  const index = await getJson<IndexResponse>(
    `${base}/chart_data/${id}/${region}/index_hour.json`,
    signal,
  );
  const chunks = index.timestamps.slice(-2);
  if (chunks.length === 0) throw new SmardError(`No data for filter ${id}`);
  const responses = await Promise.all(
    chunks.map((ts) =>
      getJson<ChunkResponse>(
        `${base}/chart_data/${id}/${region}/${id}_${region}_hour_${ts}.json`,
        signal,
      ),
    ),
  );
  const values = new Map<number, number>();
  for (const { series } of responses) {
    for (const [ts, value] of series) if (value !== null) values.set(ts, value);
  }
  return values;
}

/**
 * Joins the series into hourly slots. Price is required; renewable data is
 * optional and becomes null if its series is missing.
 */
export function buildSlots(
  prices: Map<number, number>,
  windSolar: Map<number, number> | null,
  load: Map<number, number> | null,
  from: number,
): HourSlot[] {
  return [...prices.entries()]
    .filter(([ts]) => ts >= from)
    .sort(([a], [b]) => a - b)
    .map(([start, priceEurMwh]) => {
      const ws = windSolar?.get(start);
      const l = load?.get(start);
      const share = ws !== undefined && l !== undefined ? renewableShare(ws, l) : null;
      return {
        start,
        priceEurMwh,
        renewableShare: share,
        co2: share === null ? null : estimateCo2(share),
      };
    });
}

/** Fetches everything the dashboard needs, starting at `from` (usually Berlin midnight). */
export async function fetchGridSlots(from: number, signal?: AbortSignal): Promise<HourSlot[]> {
  const [prices, windSolar, load] = await Promise.all([
    fetchSeries(FILTERS.price, signal),
    fetchSeries(FILTERS.windSolarForecast, signal).catch(() => null),
    fetchSeries(FILTERS.loadForecast, signal).catch(() => null),
  ]);
  const slots = buildSlots(prices, windSolar, load, from);
  if (slots.length === 0) throw new SmardError('SMARD returned no prices for today');
  return slots;
}
