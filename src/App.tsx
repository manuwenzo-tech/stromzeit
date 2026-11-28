import { Dashboard } from './components/Dashboard';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { isSampleMode, useGridData } from './hooks/useGridData';
import { useNow } from './hooks/useNow';
import { useI18n } from './i18n/useI18n';

export function App() {
  const { t } = useI18n();
  const now = useNow();
  const { data, isPending, isError, refetch } = useGridData(now);

  return (
    <>
      <a className="skip-link" href="#main">
        {t.skip}
      </a>
      <div className="shell">
        <Header source={data?.source} />
        {isPending && (
          <div className="grid-top" aria-busy="true">
            <div className="card skeleton" />
            <div className="card skeleton" />
            <span className="sr-only" role="status">
              {t.loading}
            </span>
          </div>
        )}
        {isError && (
          <div className="banner" role="alert">
            {t.error}
            <button type="button" className="btn-primary" onClick={() => void refetch()}>
              {t.retry}
            </button>
          </div>
        )}
        {data && <Dashboard data={data} now={now} demo={isSampleMode()} />}
        <Footer source={data?.source} fetchedAt={data?.fetchedAt} />
      </div>
    </>
  );
}
