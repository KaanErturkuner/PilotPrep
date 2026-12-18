import { useState } from 'react';
import { Link } from 'react-router';
import { useI18n, useT } from '../../i18n/useT';
import { useProgress } from '../../app/useProgress';
import { caseStatus, filterCases } from '../../lib/blackBox';
import { blackBoxCases, crmSkills } from './bank';

/** Case list with a CRM skill filter (08 §6, AC-BB-5). */
export function BlackBoxListPage() {
  const t = useT();
  const { lang } = useI18n();
  const { state } = useProgress();
  const [skill, setSkill] = useState<string | undefined>(undefined);
  const cases = filterCases(blackBoxCases, skill);

  return (
    <>
      <h2>{t('bb.title')}</h2>
      <div className="brief-options" role="group" aria-label={t('bb.filter')}>
        <button
          type="button"
          aria-pressed={skill === undefined}
          onClick={() => {
            setSkill(undefined);
          }}
        >
          {t('bb.filter.all')}
        </button>
        {crmSkills.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={skill === s.id}
            onClick={() => {
              setSkill(s.id);
            }}
          >
            {s.label[lang]}
          </button>
        ))}
      </div>
      <ul className="bb-list">
        {cases.map((c) => {
          const status = caseStatus(state, c.id);
          return (
            <li key={c.id} className="card">
              <h3>
                {c.year} · {c.title[lang]}
              </h3>
              <p>{c.aircraftAndOperation[lang]}</p>
              <p>
                {t(`bb.status.${status}`)} ·{' '}
                {c.crmSkills
                  .map((id) => crmSkills.find((s) => s.id === id)?.label[lang] ?? id)
                  .join(', ')}
              </p>
              <Link to={`/blackbox/${c.id}`}>
                {status === 'new' ? t('bb.start') : t('bb.resume')}
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
