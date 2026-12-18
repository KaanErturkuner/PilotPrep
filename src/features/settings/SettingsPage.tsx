import { useRef, useState } from 'react';
import { useT, useI18n } from '../../i18n/useT';
import { useProgress } from '../../app/useProgress';
import { localDayKey } from '../../lib/date';
import { exportBackup, parseBackup } from '../../storage/backup';
import type { ProgressState } from '../../schemas';
import { InterviewDateField } from '../shared/InterviewDateField';

type Preview = { state: ProgressState; exportedAt: string };

function summarize(s: ProgressState) {
  return {
    sessions: s.rfw.sessions.length + s.checkride.sessions.length,
    stories: s.checkride.stories.length,
    days: Object.keys(s.activity.days).length,
  };
}

export function SettingsPage() {
  const t = useT();
  const { lang, setLang } = useI18n();
  const { state, update, replace, reset, storageError } = useProgress();
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [resetStep, setResetStep] = useState<0 | 1 | 2>(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const download = () => {
    const now = new Date();
    const json = exportBackup(state, now.toISOString());
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `pilotprep-yedek-${localDayKey(now)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    const today = localDayKey(now);
    update((s) => ({ ...s, settings: { ...s.settings, lastBackupAt: today } }));
  };

  const onFile = async (file: File | undefined) => {
    setDone(false);
    setError(null);
    setPreview(null);
    if (!file) return;
    const res = parseBackup(await file.text());
    if (res.ok) setPreview({ state: res.state, exportedAt: res.exportedAt });
    else setError(t(`settings.backup.error.${res.error}`));
  };

  const confirmRestore = () => {
    if (!preview) return;
    const result = replace(preview.state);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = '';
    if (result.ok) setDone(true);
    else setError(t('settings.storageError'));
  };

  const counts = preview ? summarize(preview.state) : null;

  return (
    <>
      <h2>{t('settings.title')}</h2>

      <section className="card" aria-labelledby="lang-title">
        <h3 id="lang-title">{t('settings.language')}</h3>
        <div className="row">
          <button
            type="button"
            className="button"
            aria-pressed={lang === 'tr'}
            onClick={() => {
              setLang('tr');
            }}
          >
            Türkçe
          </button>
          <button
            type="button"
            className="button"
            aria-pressed={lang === 'en'}
            onClick={() => {
              setLang('en');
            }}
          >
            English
          </button>
        </div>
      </section>

      <section className="card">
        <InterviewDateField />
      </section>

      <section className="card" aria-labelledby="backup-title">
        <h3 id="backup-title">{t('settings.backup.title')}</h3>
        <p>{t('settings.backup.help')}</p>
        <button type="button" className="button" onClick={download}>
          {t('settings.backup.download')}
        </button>

        <div className="field">
          <label htmlFor="backup-file">{t('settings.backup.restore')}</label>
          <input
            id="backup-file"
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => {
              void onFile(e.target.files?.[0]);
            }}
          />
        </div>

        {error && (
          <p className="notice" role="alert">
            {error}
          </p>
        )}
        {done && (
          <p className="notice" role="status">
            {t('settings.backup.done')}
          </p>
        )}

        {preview && counts && (
          <div className="card preview" aria-live="polite">
            <h4>{t('settings.backup.previewTitle')}</h4>
            <p>
              {t('settings.backup.preview', {
                date: preview.exportedAt.slice(0, 10),
                sessions: counts.sessions,
                stories: counts.stories,
                days: counts.days,
              })}
            </p>
            <div className="row">
              <button type="button" className="button primary" onClick={confirmRestore}>
                {t('settings.backup.confirm')}
              </button>
              <button
                type="button"
                className="button"
                onClick={() => {
                  setPreview(null);
                }}
              >
                {t('settings.backup.cancel')}
              </button>
            </div>
          </div>
        )}
      </section>

      {storageError && (
        <p className="notice" role="alert">
          {t('settings.storageError')}
        </p>
      )}

      <section className="card" aria-labelledby="reset-title">
        <h3 id="reset-title">{t('settings.reset.title')}</h3>
        <p>{t('settings.reset.help')}</p>
        {resetStep === 0 && (
          <button
            type="button"
            className="button danger"
            onClick={() => {
              setResetStep(1);
            }}
          >
            {t('settings.reset.start')}
          </button>
        )}
        {resetStep === 1 && (
          <div className="row">
            <p>{t('settings.reset.step1')}</p>
            <button
              type="button"
              className="button danger"
              onClick={() => {
                setResetStep(2);
              }}
            >
              {t('settings.reset.confirm')}
            </button>
            <button
              type="button"
              className="button"
              onClick={() => {
                setResetStep(0);
              }}
            >
              {t('settings.backup.cancel')}
            </button>
          </div>
        )}
        {resetStep === 2 && (
          <div className="row">
            <p>{t('settings.reset.step2')}</p>
            <button
              type="button"
              className="button danger"
              onClick={() => {
                reset();
                setResetStep(0);
                setDone(false);
              }}
            >
              {t('settings.reset.confirm')}
            </button>
            <button
              type="button"
              className="button"
              onClick={() => {
                setResetStep(0);
              }}
            >
              {t('settings.backup.cancel')}
            </button>
          </div>
        )}
      </section>

      <section className="card" aria-labelledby="about-title">
        <h3 id="about-title">{t('settings.about.title')}</h3>
        <ul>
          <li>{t('settings.about.note1')}</li>
          <li>{t('settings.about.note2')}</li>
          <li>{t('settings.about.note3')}</li>
        </ul>
      </section>
    </>
  );
}
