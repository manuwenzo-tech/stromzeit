import type { DataSource } from '../domain/types';
import { useI18n } from '../i18n/useI18n';
import { BoltIcon } from './Icons';
import './Header.css';

const WAVE = 'M0 20 Q25 4 50 20 T100 20 T150 20 T200 20 T250 20 T300 20 T350 20 T400 20';

export function Header({ source }: { source: DataSource | undefined }) {
  const { t, lang, setLang } = useI18n();
  return (
    <header className="header">
      <div className="brand">
        <div className="brand-mark">
          <BoltIcon size={24} strokeWidth={2.2} />
        </div>
        <div>
          <div className="display brand-name">Stromzeit</div>
          <div className="brand-tagline">{t.tagline}</div>
        </div>
      </div>

      <svg
        className="header-flow"
        viewBox="0 0 400 40"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d={WAVE} fill="none" stroke="var(--line)" strokeWidth="1.5" />
        <path className="flow" d={WAVE} fill="none" stroke="var(--green)" strokeWidth="2" />
      </svg>

      <div className="header-actions">
        {source && (
          <div className={`live-badge ${source}`} role="status">
            <span className="live-dot" aria-hidden="true">
              <span className="live-dot-pulse" />
            </span>
            {source === 'live' ? t.liveBadge : t.sampleBadge}
          </div>
        )}
        <div className="segmented" role="group" aria-label={t.langGroup}>
          <button
            type="button"
            aria-pressed={lang === 'de'}
            onClick={() => setLang('de')}
            lang="de"
          >
            DE
          </button>
          <button
            type="button"
            aria-pressed={lang === 'en'}
            onClick={() => setLang('en')}
            lang="en"
          >
            EN
          </button>
        </div>
      </div>
    </header>
  );
}
