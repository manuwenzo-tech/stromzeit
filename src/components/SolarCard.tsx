import { useId, useState } from 'react';
import { defaultKitCost, estimateBalconySolar } from '../domain/solar';
import { useI18n } from '../i18n/useI18n';
import { stagger } from './stagger';
import './SolarCard.css';

const MONTHS = {
  de: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],
  en: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],
};

export function SolarCard() {
  const { t, num, lang } = useI18n();
  const id = useId();
  const [wattPeak, setWattPeak] = useState(800);
  const [customCost, setCustomCost] = useState<number | null>(null);
  const [priceCt, setPriceCt] = useState(35);
  const costEur = customCost ?? defaultKitCost(wattPeak);
  const est = estimateBalconySolar({ wattPeak, priceCt, costEur });
  const peakMonth = Math.max(...est.monthlyKwh);

  return (
    <section className="card" style={stagger(5)} aria-labelledby={`${id}-title`}>
      <div>
        <h2 id={`${id}-title`} className="display">
          {t.solarTitle}
        </h2>
        <p className="card-sub">{t.solarSub}</p>
      </div>

      <div>
        <label htmlFor={`${id}-wp`} className="range-label">
          <span>{t.power}</span>
          <span className="mono">{num(wattPeak)} Wp</span>
        </label>
        <input
          id={`${id}-wp`}
          type="range"
          min={300}
          max={2000}
          step={50}
          value={wattPeak}
          onChange={(e) => setWattPeak(Number(e.target.value))}
        />
      </div>

      <div className="solar-inputs">
        <label className="field">
          <span className="label">{t.kitCost}</span>
          <span className="field-box">
            <input
              type="number"
              inputMode="numeric"
              min={0}
              step={10}
              value={costEur}
              onChange={(e) => setCustomCost(e.target.value === '' ? null : Number(e.target.value))}
            />
            <span aria-hidden="true">€</span>
          </span>
        </label>
        <label className="field">
          <span className="label">{t.householdPrice}</span>
          <span className="field-box">
            <input
              type="number"
              inputMode="decimal"
              min={1}
              max={100}
              step={1}
              value={priceCt}
              onChange={(e) => setPriceCt(Math.max(0, Number(e.target.value)))}
            />
            <span aria-hidden="true">ct/kWh</span>
          </span>
        </label>
      </div>

      <figure className="solar-months" aria-label={t.monthsAria}>
        {est.monthlyKwh.map((kwh, i) => (
          <div key={i} className="solar-month" title={`${num(kwh)} kWh`}>
            <span className="solar-track">
              <span
                className="solar-bar"
                style={{
                  height: `${(kwh / peakMonth) * 100}%`,
                  animationDelay: `${400 + i * 40}ms`,
                }}
              />
            </span>
            <span className="mono solar-tick" aria-hidden="true">
              {MONTHS[lang][i]}
            </span>
          </div>
        ))}
      </figure>

      <div className="stat-grid solar-stats" aria-live="polite">
        <div>
          <div className="label">{t.yield}</div>
          <div className="stat-value" data-testid="solar-yield">
            {num(est.yieldKwh)} kWh
          </div>
        </div>
        <div>
          <div className="label">{t.perYear}</div>
          <div className="stat-value solar-save">{num(est.savedEurPerYear)} €</div>
        </div>
        <div>
          <div className="label">{t.payback}</div>
          <div className="stat-value" data-testid="solar-payback">
            {est.paybackYears === null ? '–' : `${num(est.paybackYears, 1)} ${t.years}`}
          </div>
        </div>
      </div>
      {est.clippedShare > 0 && <p className="label">{t.clipped(num(est.clippedShare * 100))}</p>}
    </section>
  );
}
