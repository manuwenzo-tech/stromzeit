import { stagger } from './stagger';
import { useI18n } from '../i18n/useI18n';
import './GreenRing.css';

const CIRCUMFERENCE = 2 * Math.PI * 52;

interface Props {
  hourLabel: string;
  share: number | null;
  co2: number | null;
}

export function GreenRing({ hourLabel, share, co2 }: Props) {
  const { t, num } = useI18n();
  const pct = share === null ? 0 : Math.round(share * 100);
  return (
    <section className="card ring-card" style={stagger(2)} aria-live="polite">
      <div className="label ring-label">
        {t.greenShare} · {hourLabel}
        <span className="ring-hint-small">{t.greenShareHint}</span>
      </div>
      <div className="ring">
        <svg
          width="180"
          height="180"
          viewBox="0 0 120 120"
          role="img"
          aria-label={share === null ? t.noGreenData : `${pct} % ${t.greenShare}, ${co2} g CO₂/kWh`}
        >
          <circle cx="60" cy="60" r="52" fill="none" stroke="var(--line)" strokeWidth="10" />
          <circle
            className="ring-fg"
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke="var(--green)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - pct / 100)}
            transform="rotate(-90 60 60)"
          />
        </svg>
        <div className="ring-center" aria-hidden="true">
          <span className="mono ring-value" data-testid="green-share">
            {share === null ? '–' : `${pct}%`}
          </span>
          {co2 !== null && <span className="label">{num(co2)} g CO₂/kWh</span>}
        </div>
      </div>
      <p className="label ring-hint">{share === null ? t.noGreenData : t.ringHint}</p>
    </section>
  );
}
