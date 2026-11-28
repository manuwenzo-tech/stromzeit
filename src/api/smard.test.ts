import { FILTERS, SmardError, buildSlots, fetchSeries } from './smard';

const H = 3_600_000;
const T0 = Date.UTC(2026, 10, 23, 23); // Monday 00:00 Berlin

function mockFetch(routes: Record<string, unknown>) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = String(input);
    if (!(url in routes)) return new Response('not found', { status: 404 });
    return new Response(JSON.stringify(routes[url]));
  });
}

afterEach(() => vi.restoreAllMocks());

describe('fetchSeries', () => {
  it('loads the two newest weekly chunks and merges them', async () => {
    const base = '/smard/chart_data/4169/DE-LU';
    const prev = T0 - 7 * 24 * H;
    const spy = mockFetch({
      [`${base}/index_hour.json`]: { timestamps: [prev - 7 * 24 * H, prev, T0] },
      [`${base}/4169_DE-LU_hour_${prev}.json`]: { series: [[T0 - H, 80]] },
      [`${base}/4169_DE-LU_hour_${T0}.json`]: {
        series: [
          [T0, 90],
          [T0 + H, null],
        ],
      },
    });
    const values = await fetchSeries(FILTERS.price, undefined, '/smard');
    expect([...values.entries()]).toEqual([
      [T0 - H, 80],
      [T0, 90],
    ]);
    expect(spy).toHaveBeenCalledTimes(3);
  });

  it('throws a SmardError on HTTP errors', async () => {
    mockFetch({});
    await expect(fetchSeries(FILTERS.price, undefined, '/smard')).rejects.toBeInstanceOf(
      SmardError,
    );
  });
});

describe('buildSlots', () => {
  it('joins prices with the renewable forecast and drops past days', () => {
    const prices = new Map([
      [T0 - H, 50],
      [T0 + H, 70],
      [T0, 60],
    ]);
    const windSolar = new Map([[T0, 30_000]]);
    const load = new Map([[T0, 60_000]]);
    const slots = buildSlots(prices, windSolar, load, T0);
    expect(slots.map((s) => s.start)).toEqual([T0, T0 + H]);
    expect(slots[0]).toMatchObject({ priceEurMwh: 60, renewableShare: 0.5, co2: 325 });
    expect(slots[1]).toMatchObject({ renewableShare: null, co2: null });
  });

  it('works without any renewable data', () => {
    expect(buildSlots(new Map([[T0, 1]]), null, null, T0)[0]?.co2).toBeNull();
  });
});
