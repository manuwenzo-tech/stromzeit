import { useQuery } from '@tanstack/react-query';
import { fetchGridSlots } from '../api/smard';
import { sampleSlots } from '../api/sampleData';
import { startOfBerlinDay } from '../domain/time';
import type { GridData } from '../domain/types';

export function isSampleMode(): boolean {
  if (import.meta.env.VITE_DATA_MODE === 'sample') return true;
  return new URLSearchParams(window.location.search).has('demo');
}

/** Loads today's (and, after ~13:00, tomorrow's) grid data. Falls back to sample data. */
export async function loadGridData(now: number, signal?: AbortSignal): Promise<GridData> {
  const dayStart = startOfBerlinDay(now);
  if (!isSampleMode()) {
    try {
      const slots = await fetchGridSlots(dayStart, signal);
      return { slots, source: 'live', fetchedAt: Date.now() };
    } catch (error) {
      if (signal?.aborted) throw error;
      console.warn('[stromzeit] SMARD unavailable, using sample data', error);
    }
  }
  return { slots: sampleSlots(dayStart), source: 'sample', fetchedAt: Date.now() };
}

export function useGridData(now: number) {
  const dayStart = startOfBerlinDay(now);
  return useQuery({
    // Keyed by day so the dashboard refetches after midnight.
    queryKey: ['grid', dayStart],
    queryFn: ({ signal }) => loadGridData(now, signal),
    staleTime: 15 * 60_000,
    refetchInterval: 30 * 60_000,
  });
}
