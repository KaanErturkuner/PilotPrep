import { useRegisterSW } from 'virtual:pwa-register/react';
import { useT } from '../../i18n/useT';

/** "Yeni sürüm" band (A1-05). registerType is 'prompt', so the user decides when to reload. */
export function UpdateBanner() {
  const t = useT();
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();
  if (!needRefresh) return null;
  return (
    <div className="notice update-banner" role="status">
      <span>{t('pwa.update')}</span>{' '}
      <button
        type="button"
        className="button"
        onClick={() => {
          void updateServiceWorker(true);
        }}
      >
        {t('pwa.reload')}
      </button>
    </div>
  );
}
