import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useT } from '../../i18n/useT';
import { useProgress } from '../../app/useProgress';
import { createRng } from '../../lib/random';
import {
  planFull,
  planQuick,
  planWeak,
  sectionStats,
  SECTION_ORDER,
  type CheckrideMode,
} from '../../lib/checkride';
import type { CheckrideSection } from '../../schemas/checkride';
import type { CheckrideSession } from '../../schemas/progress';
import { bank, sectionOf } from './bank';

const SECTIONS_WITH_LABEL: readonly CheckrideSection[] = SECTION_ORDER;

export function CheckridePage() {
  const t = useT();
  const navigate = useNavigate();
  const { state, update } = useProgress();
  const [mode, setMode] = useState<CheckrideMode>('quick');
  const [chosen, setChosen] = useState<Set<CheckrideSection>>(new Set(SECTIONS_WITH_LABEL));
  const [message, setMessage] = useState<string | null>(null);

  const unfinished = state.checkride.sessions.find((s) => s.endedAt === undefined);
  const reviewCount = state.checkride.reviewList.length;

  const toggle = (s: CheckrideSection) => {
    setChosen((prev) => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s);
      else next.add(s);
      return next;
    });
  };

  const start = () => {
    const seed = Date.now() % 4294967296;
    const rng = createRng(seed);
    const now = new Date().toISOString();
    const recentCutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recentIds = new Set(
      state.checkride.sessions
        .filter((s) => Date.parse(s.startedAt) >= recentCutoff)
        .flatMap((s) => s.items.map((i) => i.questionId)),
    );
    let ids: string[] | null;
    if (mode === 'full') {
      ids = planFull(bank, rng);
    } else if (mode === 'weak') {
      ids = planWeak(bank, sectionStats(state.checkride.sessions, sectionOf), rng);
      if (!ids) {
        setMessage(t('ck.weak.needRound'));
        return;
      }
    } else {
      const sections = SECTION_ORDER.filter((s) => chosen.has(s));
      if (sections.length === 0) {
        setMessage(t('ck.noSection'));
        return;
      }
      ids = planQuick(bank, sections, rng, recentIds);
    }
    if (ids.length === 0) {
      setMessage(t('ck.noQuestions'));
      return;
    }
    const session: CheckrideSession = {
      id: `ck-${Date.now().toString(36)}`,
      startedAt: now,
      mode,
      items: ids.map((questionId) => ({ questionId, startedAt: now, coveredPointIdx: [] })),
    };
    update((s) => ({ ...s, checkride: { ...s.checkride, sessions: [...s.checkride.sessions, session] } }));
    void navigate(`/checkride/session/${session.id}`);
  };

  return (
    <>
      <h2>{t('ck.title')}</h2>
      <p>{t('ck.intro')}</p>

      {unfinished ? (
        <p>
          <Link className="button" to={`/checkride/session/${unfinished.id}`}>
            {t('ck.resume')}
          </Link>
        </p>
      ) : null}

      <fieldset className="card">
        <legend>{t('ck.modes')}</legend>
        {(['quick', 'full', 'weak'] as const).map((m) => (
          <label key={m} className="choice">
            <input type="radio" name="mode" checked={mode === m} onChange={() => { setMode(m); }} />
            {t(`ck.mode.${m}`)}
          </label>
        ))}
      </fieldset>

      {mode === 'quick' ? (
        <fieldset className="card">
          <legend>{t('ck.sections')}</legend>
          {SECTIONS_WITH_LABEL.map((s) => (
            <label key={s} className="choice">
              <input type="checkbox" checked={chosen.has(s)} onChange={() => { toggle(s); }} />
              {t(`ck.section.${s}`)}
            </label>
          ))}
        </fieldset>
      ) : null}

      <button type="button" className="button primary" onClick={start}>
        {t('ck.start')}
      </button>
      {message ? <p role="status">{message}</p> : null}

      <p>
        <Link to="/checkride/stories">{t('ck.stories.link', { n: state.checkride.stories.length })}</Link>
      </p>
      <p>{t('ck.reviewList.link', { n: reviewCount })}</p>
    </>
  );
}
