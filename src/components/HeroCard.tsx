import { stagger } from './stagger';
import type { PriceLevel } from '../domain/prices';
import { useI18n } from '../i18n/useI18n';
import './HeroCard.css';

interface Props {
  hourLabel: string;
  priceCt: number | null;
  level: PriceLevel | null;
  applianceName: string;
  /** Formatted best window, or null when "now" is already the best time. */
  bestRange: string | null;
}

export function HeroCard({ hourLabel, priceCt, level, applianceName, bestRange }: Props) {
  const { t, num } = useI18n();
  return (
    <section className="card hero" style={stagger(1)} aria-labelledby="hero-title">
      <div className="label hero-now">
        {t.nowLabel} · {hourLabel}
      </div>
      <div className="hero-price-row">
        <div className="hero-price">
          <span className={`mono hero-value level-${level ?? 'mid'}`} data-testid="current-price">
            {priceCt === null ? '–' : num(priceCt, 0)}
          </span>
          <span className="hero-unit">ct/kWh</span>
        </div>
        {level && <span className={`level-pill level-${level}`}>{t.level[level]}</span>}
      </div>
      <h1 id="hero-title" className="display hero-title">
        {bestRange ? (
          <HeadlineWithRange text={t.headline(applianceName, '\u0000')} range={bestRange} />
        ) : (
          t.headlineNow(applianceName)
        )}
      </h1>
      <p className="hero-sub">{t.heroSub}</p>
    </section>
  );
}

/** Highlights the time range inside a translated sentence without splitting translations. */
function HeadlineWithRange({ text, range }: { text: string; range: string }) {
  const [before, after] = text.split('\u0000');
  return (
    <>
      {before}
      <span className="hero-range">{range}</span>
      {after}
    </>
  );
}
