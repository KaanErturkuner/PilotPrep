import { useLocation } from 'react-router';
import { useT } from '../../i18n/useT';

export function HomePage() {
  const t = useT();
  const location = useLocation();
  const notFound = (location.state as { notFound?: boolean } | null)?.notFound === true;

  return (
    <>
      {notFound && (
        <p className="notice" role="status">
          {t('route.notfound')}
        </p>
      )}
      <section className="card" aria-labelledby="today-title">
        <h2 id="today-title">{t('nav.home')}</h2>
        <p>{t('page.placeholder')}</p>
      </section>
    </>
  );
}
