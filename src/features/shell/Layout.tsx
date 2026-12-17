import { NavLink, Outlet } from 'react-router';
import { useI18n } from '../../i18n/useT';
import { UpdateBanner } from './UpdateBanner';

const NAV = [
  { to: '/', key: 'nav.home' },
  { to: '/brief', key: 'nav.brief' },
  { to: '/checkride', key: 'nav.checkride' },
  { to: '/rfw', key: 'nav.rfw' },
  { to: '/blackbox', key: 'nav.blackbox' },
  { to: '/deck', key: 'nav.deck' },
] as const;

export function Layout() {
  const { t, lang, setLang } = useI18n();

  return (
    <>
      <header className="app-header">
        <h1 className="app-title">{t('app.title')}</h1>
        <div>
          <button
            type="button"
            className="button"
            onClick={() => {
              setLang(lang === 'tr' ? 'en' : 'tr');
            }}
            aria-label={t('lang.switch')}
          >
            {t('lang.switch')}
          </button>{' '}
          <NavLink to="/settings">{t('nav.settings')}</NavLink>
        </div>
      </header>
      <UpdateBanner />
      <main className="app-main">
        <Outlet />
      </main>
      <nav className="app-nav" aria-label="Main">
        {NAV.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'}>
            {t(item.key)}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
