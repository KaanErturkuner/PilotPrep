import { useT } from '../../i18n/useT';

/** Stand-in for module screens until their stage ships. */
export function PlaceholderPage({ titleKey }: { titleKey: string }) {
  const t = useT();
  return (
    <section className="card" aria-labelledby="page-title">
      <h2 id="page-title">{t(titleKey)}</h2>
      <p>{t('page.placeholder')}</p>
    </section>
  );
}
