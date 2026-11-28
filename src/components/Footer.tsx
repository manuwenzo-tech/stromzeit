import type { DataSource } from '../domain/types';
import { formatClock } from '../domain/time';
import { useI18n } from '../i18n/useI18n';
import { LockIcon } from './Icons';

export function Footer({ source, fetchedAt }: { source?: DataSource; fetchedAt?: number }) {
  const { t } = useI18n();
  return (
    <footer className="footer">
      <span>
        {t.source}{' '}
        <a href="https://www.smard.de" target="_blank" rel="noreferrer">
          SMARD.de
        </a>{' '}
        (Bundesnetzagentur, CC BY 4.0)
        {source === 'sample' && <> · {t.sampleNote}</>}
        {source === 'live' && fetchedAt && <> · {t.updated(formatClock(fetchedAt))}</>}
      </span>
      <span className="footer-privacy">
        <LockIcon size={16} />
        {t.privacy}
      </span>
    </footer>
  );
}
