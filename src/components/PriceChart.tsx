import { useEffect, useRef, type KeyboardEvent } from 'react';
import type { PriceLevel } from '../domain/prices';
import { berlinParts, formatHour } from '../domain/time';
import type { HourSlot, PriceMode } from '../domain/types';
import { useI18n } from '../i18n/useI18n';
import { barScale } from './format';
import { stagger } from './stagger';
import './PriceChart.css';

export type Day = 'today' | 'tomorrow';

interface Props {
  slots: readonly HourSlot[];
  levels: readonly PriceLevel[];
  toCt: (eurMwh: number) => number;
  selected: number | null;
  onSelect: (start: number) => void;
  nowStart: number;
  /** Best window, as indices into `slots`. */
  band: { from: number; hours: number } | null;
  day: Day;
  onDayChange: (day: Day) => void;
  hasTomorrow: boolean;
  priceMode: PriceMode;
  onPriceModeChange: (mode: PriceMode) => void;
}

export function PriceChart({
  slots,
  levels,
  toCt,
  selected,
  onSelect,
  nowStart,
  band,
  day,
  onDayChange,
  hasTomorrow,
  priceMode,
  onPriceModeChange,
}: Props) {
  const { t, num } = useI18n();
  const barsRef = useRef<HTMLDivElement>(null);
  const values = slots.map((s) => toCt(s.priceEurMwh));
  const scale = barScale(values);
  const selectedIndex = slots.findIndex((s) => s.start === selected);
  const sel = selectedIndex >= 0 ? slots[selectedIndex] : undefined;

  // On narrow screens the chart scrolls sideways: keep the selected hour in view.
  useEffect(() => {
    const container = barsRef.current?.parentElement;
    const bar = barsRef.current?.querySelectorAll<HTMLElement>('button')[selectedIndex];
    if (!container || !bar || container.scrollWidth <= container.clientWidth) return;
    container.scrollLeft = bar.offsetLeft - container.clientWidth / 2 + bar.offsetWidth / 2;
  }, [selectedIndex]);

  // Roving tab index: the chart is one tab stop, arrow keys move between hours.
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const keys: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      Home: -Infinity,
      End: Infinity,
    };
    const step = keys[e.key];
    if (step === undefined || slots.length === 0) return;
    e.preventDefault();
    const current = selectedIndex < 0 ? 0 : selectedIndex;
    const next = Math.max(0, Math.min(slots.length - 1, current + step));
    onSelect(slots[next]!.start);
    barsRef.current?.querySelectorAll<HTMLButtonElement>('button')[next]?.focus();
  }

  return (
    <section className="card chart-card" style={stagger(3)} aria-labelledby="chart-title">
      <div className="chart-head">
        <div>
          <h2 id="chart-title" className="display">
            {t.chartTitle}
          </h2>
          <p className="card-sub">{t.chartSub}</p>
        </div>
        <div className="chart-controls">
          <div className="segmented" role="group" aria-label={t.dayGroup}>
            <button
              type="button"
              aria-pressed={day === 'today'}
              onClick={() => onDayChange('today')}
            >
              {t.today}
            </button>
            <button
              type="button"
              aria-pressed={day === 'tomorrow'}
              onClick={() => onDayChange('tomorrow')}
              disabled={!hasTomorrow}
              title={hasTomorrow ? undefined : t.tomorrowPending}
            >
              {t.tomorrow}
            </button>
          </div>
          <div className="segmented" role="group" aria-label={t.priceModeGroup}>
            <button
              type="button"
              aria-pressed={priceMode === 'consumer'}
              onClick={() => onPriceModeChange('consumer')}
              title={t.consumerHint}
            >
              {t.consumer}
            </button>
            <button
              type="button"
              aria-pressed={priceMode === 'wholesale'}
              onClick={() => onPriceModeChange('wholesale')}
            >
              {t.wholesale}
            </button>
          </div>
        </div>
      </div>

      {sel && (
        <div className="mono chart-readout" aria-live="polite" data-testid="chart-readout">
          {formatHour(sel.start)} · {num(toCt(sel.priceEurMwh), 1)} ct
          {sel.co2 !== null && <> · {num(sel.co2)} g CO₂</>}
        </div>
      )}

      <div className="chart-scroll">
        <div
          className="chart-bars"
          ref={barsRef}
          role="group"
          aria-label={t.chartTitle}
          onKeyDown={onKeyDown}
        >
          {band && (
            <div
              className="chart-band"
              data-testid="best-window"
              style={{
                left: `${(band.from / slots.length) * 100}%`,
                width: `${(band.hours / slots.length) * 100}%`,
              }}
            />
          )}
          {slots.map((slot, i) => {
            const hour = berlinParts(slot.start).hour;
            const level = levels[i] ?? 'mid';
            const value = values[i]!;
            const isSelected = slot.start === selected;
            const isNow = slot.start === nowStart;
            return (
              <button
                key={slot.start}
                type="button"
                className={`chart-col${isSelected ? ' sel' : ''}${isNow ? ' now' : ''}`}
                aria-pressed={isSelected}
                aria-label={t.hourAria(formatHour(slot.start), num(value, 1), t.level[level])}
                tabIndex={isSelected || (selectedIndex < 0 && i === 0) ? 0 : -1}
                onClick={() => onSelect(slot.start)}
              >
                <span className="chart-track">
                  <span
                    className={`chart-bar bar-${level}`}
                    style={{
                      height: `${scale(value)}%`,
                      animationDelay: `${i * 35}ms`,
                    }}
                  />
                </span>
                <span className="mono chart-tick" aria-hidden="true">
                  {hour % 3 === 0 ? String(hour).padStart(2, '0') : ''}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <ul className="chart-legend">
        <li>
          <span className="swatch bar-cheap" />
          {t.level.cheap}
        </li>
        <li>
          <span className="swatch bar-mid" />
          {t.level.mid}
        </li>
        <li>
          <span className="swatch bar-pricey" />
          {t.level.pricey}
        </li>
        <li>
          <span className="swatch swatch-window" />
          {t.legendWindow}
        </li>
        {priceMode === 'consumer' && <li className="chart-note">{t.consumerHint}</li>}
      </ul>
    </section>
  );
}
