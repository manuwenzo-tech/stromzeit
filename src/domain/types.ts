/** One hour of the German/Luxembourg day-ahead market, enriched with grid data. */
export interface HourSlot {
  /** Start of the hour, epoch milliseconds (UTC). */
  start: number;
  /** Day-ahead wholesale price in €/MWh (can be negative). */
  priceEurMwh: number;
  /** Forecast share of wind + solar in the grid load, 0..1, or null if unknown. */
  renewableShare: number | null;
  /** Estimated carbon intensity in g CO₂/kWh, or null if unknown. */
  co2: number | null;
}

export type DataSource = 'live' | 'sample';

export interface GridData {
  slots: HourSlot[];
  source: DataSource;
  /** Epoch ms when the data was produced (fetched or generated). */
  fetchedAt: number;
}

export type PriceMode = 'consumer' | 'wholesale';
export type Objective = 'price' | 'co2';
