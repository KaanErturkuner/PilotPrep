import { useLocation } from 'react-router';
import { useT } from '../../i18n/useT';
import { useProgress } from '../../app/useProgress';
import { localDayKey } from '../../lib/date';
import { currentStreak } from '../../lib/scoring';
import { TodayBrief } from '../brief/TodayBrief';

export function HomePage() {
  const t = useT();
  const location = useLocation();
  const notFound = (location.state as { notFound?: boolean } | null)?.notFound === true;
  const { state } = useProgress();
  const streak = currentStreak(state.activity.days, localDayKey(new Date()));

  return (
    <>
      {notFound && (
        <p className="notice" role="status">
          {t('route.notfound')}
        </p>
      )}
      <TodayBrief />
      <section className="card" aria-labelledby="home-title">
        <h2 id="home-title">{t('home.title')}</h2>
        <p>{t('home.welcome')}</p>
        <p>{t('home.streak', { n: streak })}</p>
      </section>
      <section className="card" aria-labelledby="plan-title">
        <h2 id="plan-title">{t('home.plan.title')}</h2>
        <p>{t('home.plan.placeholder')}</p>
      </section>
    </>
  );
}
