import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useI18n, useT } from '../../i18n/useT';
import { useProgress } from '../../app/useProgress';
import {
  buildScreens,
  isAnswered,
  resumeIndex,
  type ChoiceAnswer,
  type Screen,
} from '../../lib/blackBox';
import type { BlackBoxCase } from '../../schemas/blackBox';
import type { ProgressState } from '../../schemas';
import { blackBoxCaseById, sourceUrlById } from './bank';

const ONE_MINUTE_S = 60;

/** Case flow: steps → decisions (answer, then outcome) → findings → one-minute exercise (08 §3). */
export function BlackBoxCasePage() {
  const t = useT();
  const { caseId } = useParams();
  const c = caseId === undefined ? undefined : blackBoxCaseById.get(caseId);
  if (c === undefined) {
    return (
      <section className="card">
        <p>{t('bb.notfound')}</p>
        <Link to="/blackbox">{t('bb.back')}</Link>
      </section>
    );
  }
  return <CaseFlow key={c.id} c={c} />;
}

function CaseFlow({ c }: { c: BlackBoxCase }) {
  const t = useT();
  const { lang } = useI18n();
  const { state, update } = useProgress();
  const navigate = useNavigate();
  const screens = useMemo(() => buildScreens(c), [c]);
  const saved = state.blackBox.cases[c.id];
  const [index, setIndex] = useState(() => resumeIndex(saved?.step, screens.length));
  const [pick, setPick] = useState<ChoiceAnswer>({});
  const screen: Screen | undefined = screens[index];

  // Record the start once, so "started" shows in the list (AC-BB-6).
  useEffect(() => {
    if (state.blackBox.cases[c.id] !== undefined) return;
    update((s) => withEntry(s, c.id, (e) => e));
  }, [c.id, state.blackBox.cases, update]);

  const goTo = (next: number, extra?: { choice?: { id: string; answer: ChoiceAnswer } }) => {
    setPick({});
    setIndex(next);
    update((s) =>
      withEntry(s, c.id, (e) => ({
        ...e,
        step: next,
        choices:
          extra?.choice === undefined
            ? e.choices
            : { ...e.choices, [extra.choice.id]: extra.choice.answer },
      })),
    );
  };

  if (screen === undefined) return null;
  const total = c.timeline.length;

  return (
    <article className="bb-case">
      <h2>{c.title[lang]}</h2>
      <p className="brief-theme">
        {c.year} · {c.aircraftAndOperation[lang]}
      </p>
      {screen.kind === 'step' && (
        <section className="card" aria-labelledby="bb-step">
          <h3 id="bb-step">{t('bb.step', { n: screen.step.step, total })}</h3>
          <p>{screen.step.text[lang]}</p>
          <button
            type="button"
            onClick={() => {
              goTo(index + 1);
            }}
          >
            {t('bb.next')}
          </button>
        </section>
      )}
      {screen.kind === 'decision' && (
        <section className="card" aria-labelledby="bb-decision">
          <h3 id="bb-decision">{t('bb.decision.label')}</h3>
          <p>{screen.decision.prompt[lang]}</p>
          <div className="brief-options">
            {screen.decision.options.map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={pick.optionId === o.id}
                onClick={() => {
                  setPick((p) => ({ ...p, optionId: o.id }));
                }}
              >
                {o.text[lang]}
              </button>
            ))}
          </div>
          <label>
            {t('bb.decision.free')}
            <textarea
              rows={3}
              value={pick.freeText ?? ''}
              onChange={(e) => {
                setPick((p) => ({ ...p, freeText: e.target.value }));
              }}
            />
          </label>
          {!isAnswered(pick) && <p className="hint">{t('bb.decision.need')}</p>}
          <button
            type="button"
            disabled={!isAnswered(pick)}
            onClick={() => {
              goTo(index + 1, { choice: { id: screen.decision.id, answer: pick } });
            }}
          >
            {t('bb.next')}
          </button>
        </section>
      )}
      {screen.kind === 'outcome' && (
        <section className="card" aria-labelledby="bb-outcome">
          <h3 id="bb-outcome">{t('bb.outcome.title')}</h3>
          <p>{screen.decision.whatHappened[lang]}</p>
          <h4>{t('bb.discussion')}</h4>
          <p>{screen.decision.discussion[lang]}</p>
          <button
            type="button"
            onClick={() => {
              goTo(index + 1);
            }}
          >
            {t('bb.next')}
          </button>
        </section>
      )}
      {screen.kind === 'findings' && (
        <section className="card" aria-labelledby="bb-findings">
          <h3 id="bb-findings">{t('bb.findings')}</h3>
          <ul>
            {c.findings.map((f) => (
              <li key={f.en}>{f[lang]}</li>
            ))}
          </ul>
          <h4>{t('bb.lessons')}</h4>
          <ul>
            {c.crmLessons.map((l) => (
              <li key={l.en}>{l[lang]}</li>
            ))}
          </ul>
          <p>
            <a href={sourceUrlById.get(c.reportSourceId)} target="_blank" rel="noreferrer">
              {t('bb.report')}
            </a>{' '}
            <small>{t('bb.report.note')}</small>
          </p>
          <button
            type="button"
            onClick={() => {
              goTo(index + 1);
            }}
          >
            {t('bb.next')}
          </button>
        </section>
      )}
      {screen.kind === 'minute' && (
        <OneMinute
          c={c}
          onComplete={(text) => {
            update((s) =>
              withEntry(s, c.id, (e) => ({
                ...e,
                completedAt: new Date().toISOString(),
                oneMinuteText: text,
              })),
            );
            void navigate('/blackbox');
          }}
        />
      )}
    </article>
  );
}

function OneMinute({ c, onComplete }: { c: BlackBoxCase; onComplete: (text: string) => void }) {
  const t = useT();
  const { lang } = useI18n();
  const [startedMs] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [text, setText] = useState('');
  const [showExample, setShowExample] = useState(false);
  const left = Math.max(0, ONE_MINUTE_S - Math.floor((now - startedMs) / 1000));

  useEffect(() => {
    if (left === 0) return;
    const id = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => {
      window.clearInterval(id);
    };
  }, [left]);

  return (
    <section className="card" aria-labelledby="bb-minute">
      <h3 id="bb-minute">{t('bb.minute.title')}</h3>
      <p>{t('bb.minute.hint')}</p>
      <p role="timer">{left > 0 ? t('bb.minute.left', { n: left }) : t('bb.minute.done')}</p>
      <label>
        <textarea
          rows={5}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
          }}
        />
      </label>
      <button
        type="button"
        onClick={() => {
          setShowExample((v) => !v);
        }}
      >
        {t('bb.minute.show')}
      </button>
      {showExample && <p>{c.oneMinuteExample[lang]}</p>}
      <button
        type="button"
        onClick={() => {
          onComplete(text);
        }}
      >
        {t('bb.minute.complete')}
      </button>
    </section>
  );
}

function withEntry(
  s: ProgressState,
  caseId: string,
  change: (
    e: NonNullable<ProgressState['blackBox']['cases'][string]>,
  ) => NonNullable<ProgressState['blackBox']['cases'][string]>,
): ProgressState {
  const current = s.blackBox.cases[caseId] ?? { startedAt: new Date().toISOString(), choices: {} };
  return { ...s, blackBox: { cases: { ...s.blackBox.cases, [caseId]: change(current) } } };
}
