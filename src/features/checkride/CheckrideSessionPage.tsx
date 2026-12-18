import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { useI18n, useT } from '../../i18n/useT';
import { useProgress } from '../../app/useProgress';
import {
  currentIndex,
  isComplete,
  remainingSeconds,
  sectionStats,
  suggestFromPoints,
  weakestItems,
} from '../../lib/checkride';
import { browserRecorderDeps, createVoiceRecorder, type RecorderStatus, type VoiceRecorder } from '../../lib/recorder';
import type { CheckrideQuestion } from '../../schemas/checkride';
import type { CheckrideSession } from '../../schemas/progress';
import { questionById, sectionOf } from './bank';

type Lang = 'tr' | 'en';
type Score = 1 | 2 | 3 | 4 | 5;

function textOf(q: CheckrideQuestion, lang: Lang) {
  return {
    question: q.question[lang],
    hints: q.hints.map((h) => h[lang]),
    points: q.expectedPoints.map((p) => p[lang]),
    followUps: q.followUps.map((f) => f[lang]),
  };
}

export function CheckrideSessionPage() {
  const t = useT();
  const { lang: uiLang } = useI18n();
  const { sessionId } = useParams();
  const { state, update } = useProgress();
  const session = state.checkride.sessions.find((s) => s.id === sessionId);

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [showOther, setShowOther] = useState(false);
  const [phase, setPhase] = useState<'answer' | 'evaluate'>('answer');
  const [score, setScore] = useState<Score>(3);
  const [hintOpen, setHintOpen] = useState(false);
  const [recStatus, setRecStatus] = useState<RecorderStatus>('idle');
  const [clipUrl, setClipUrl] = useState<string | null>(null);
  const [recorder] = useState<VoiceRecorder | null>(() => {
    const deps = browserRecorderDeps();
    return deps ? createVoiceRecorder(deps) : null;
  });

  useEffect(() => {
    const id = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => {
      clearInterval(id);
    };
  }, []);

  // Leaving the screen drops the audio (AK-12).
  useEffect(() => {
    return () => {
      recorder?.discard();
      setClipUrl((url) => {
        if (url) URL.revokeObjectURL(url);
        return null;
      });
    };
  }, [recorder]);

  if (!session) {
    return (
      <>
        <p>{t('ck.session.notFound')}</p>
        <Link to="/checkride">{t('ck.report.home')}</Link>
      </>
    );
  }
  if (isComplete(session)) return <Navigate to={`/checkride/report/${session.id}`} replace />;

  const idx = currentIndex(session);
  const item = session.items[idx];
  const q = item ? questionById.get(item.questionId) : undefined;
  if (!item || !q) return null;

  const primary: Lang = q.section === 'english' ? 'en' : uiLang;
  const secondary: Lang = primary === 'en' ? 'tr' : 'en';
  const lang = showOther ? secondary : primary;
  const text = textOf(q, lang);
  const remaining = remainingSeconds(item.startedAt, nowMs);
  const timeUp = remaining === 0;
  const matching = state.checkride.stories.filter((st) => st.tags.some((tg) => q.storyTags.includes(tg)));
  const covered = item.coveredPointIdx;
  const suggested = suggestFromPoints(covered.length, q.expectedPoints.length);

  const patchItem = (fn: (it: CheckrideSession['items'][number]) => CheckrideSession['items'][number]) => {
    update((s) => ({
      ...s,
      checkride: {
        ...s.checkride,
        sessions: s.checkride.sessions.map((x) =>
          x.id === session.id ? { ...x, items: x.items.map((it, i) => (i === idx ? fn(it) : it)) } : x,
        ),
      },
    }));
  };

  const togglePoint = (i: number) => {
    const next = covered.includes(i) ? covered.filter((x) => x !== i) : [...covered, i].sort((a, b) => a - b);
    patchItem((it) => ({ ...it, coveredPointIdx: next }));
    setScore(suggestFromPoints(next.length, q.expectedPoints.length));
  };

  const finish = () => {
    setScore(suggested);
    setPhase('evaluate');
  };

  const next = () => {
    const now = new Date().toISOString();
    update((s) => ({
      ...s,
      checkride: {
        ...s.checkride,
        sessions: s.checkride.sessions.map((x) => {
          if (x.id !== session.id) return x;
          const items = x.items.map((it, i) => {
            if (i === idx) return { ...it, score };
            if (i === idx + 1) return { ...it, startedAt: now };
            return it;
          });
          const done = items.every((it) => it.score !== undefined);
          return done ? { ...x, items, endedAt: now } : { ...x, items };
        }),
      },
    }));
    setPhase('answer');
    setShowOther(false);
    setHintOpen(false);
    setClipUrl((url) => {
      if (url) URL.revokeObjectURL(url);
      return null;
    });
  };

  const toggleRecord = async () => {
    if (!recorder) return;
    if (recorder.status() === 'recording') {
      const r = await recorder.stop();
      setRecStatus('idle');
      if (r) {
        setClipUrl(URL.createObjectURL(r.blob));
        patchItem((it) => ({ ...it, spokenSeconds: r.seconds }));
      }
    } else {
      setRecStatus(await recorder.start());
    }
  };

  const micMessage =
    recStatus === 'denied'
      ? t('ck.session.micDenied')
      : recStatus === 'unsupported' || !recorder
        ? t('ck.session.micUnsupported')
        : recStatus === 'error'
          ? t('ck.session.micError')
          : null;

  return (
    <>
      <p aria-live="polite">
        {t('ck.session.progress', { i: idx + 1, n: session.items.length })}
      </p>
      <p className={timeUp ? 'timer timer-up' : 'timer'} aria-live="polite">
        {timeUp ? t('ck.session.timeUp') : t('ck.session.remaining', { s: remaining })}
      </p>

      <article className="card">
        <p className="big">{text.question}</p>
        <button type="button" onClick={() => { setShowOther((v) => !v); }}>
          {showOther ? t('ck.session.showPrimary') : t('ck.session.showOther')}
        </button>
        {q.hints.length > 0 ? (
          <>
            <button type="button" onClick={() => { setHintOpen((v) => !v); }}>
              {t('ck.session.hint')}
            </button>
            {hintOpen ? <p>{text.hints.join(' · ')}</p> : null}
          </>
        ) : null}
        {matching.length > 0 ? (
          <details>
            <summary>{t('ck.session.matchingStories', { n: matching.length })}</summary>
            <ul>
              {matching.map((st) => (
                <li key={st.id}>{st.title}</li>
              ))}
            </ul>
          </details>
        ) : null}
      </article>

      {phase === 'answer' ? (
        <section aria-label={t('ck.session.answer')}>
          <label className="field">
            {t('ck.session.answer')}
            <textarea
              key={item.questionId}
              defaultValue={item.answerText ?? ''}
              onBlur={(e) => {
                const value = e.target.value;
                patchItem((it) => ({ ...it, answerText: value }));
              }}
            />
          </label>
          <div className="row">
            <button type="button" onClick={() => void toggleRecord()} disabled={!recorder}>
              {recStatus === 'recording' ? t('ck.session.stop') : t('ck.session.record')}
            </button>
            {micMessage ? <p role="status">{micMessage}</p> : null}
          </div>
          {clipUrl ? (
            <>
              <audio controls src={clipUrl} />
              {item.spokenSeconds !== undefined ? (
                <p>{t('ck.session.spoken', { s: item.spokenSeconds })}</p>
              ) : null}
            </>
          ) : null}
          <button type="button" className="primary" onClick={finish}>
            {t('ck.session.finish')}
          </button>
        </section>
      ) : (
        <section aria-label={t('ck.eval.expected')}>
          <fieldset>
            <legend>{t('ck.eval.expected')}</legend>
            {text.points.map((p, i) => (
              <label key={i} className="choice">
                <input type="checkbox" checked={covered.includes(i)} onChange={() => { togglePoint(i); }} />
                {p}
              </label>
            ))}
          </fieldset>
          <p>{t('ck.eval.suggested', { n: suggested })}</p>
          <label className="field">
            {t('ck.eval.score')}
            <select value={score} onChange={(e) => { setScore(Number(e.target.value) as Score); }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          {text.followUps.length > 0 ? (
            <>
              <h3>{t('ck.eval.followUps')}</h3>
              <ul>
                {text.followUps.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </>
          ) : null}
          <button type="button" className="primary" onClick={next}>
            {idx + 1 >= session.items.length ? t('ck.eval.done') : t('ck.eval.next')}
          </button>
        </section>
      )}
    </>
  );
}

export function CheckrideReportPage() {
  const t = useT();
  const { lang: uiLang } = useI18n();
  const { sessionId } = useParams();
  const { state, update } = useProgress();
  const session = state.checkride.sessions.find((s) => s.id === sessionId);
  if (!session) {
    return (
      <>
        <p>{t('ck.session.notFound')}</p>
        <Link to="/checkride">{t('ck.report.home')}</Link>
      </>
    );
  }
  if (!isComplete(session)) return <Navigate to={`/checkride/session/${session.id}`} replace />;

  const stats = sectionStats([session], sectionOf);
  const weakest = weakestItems(session, 3);

  const addToReview = (questionId: string) => {
    update((s) => ({
      ...s,
      checkride: {
        ...s.checkride,
        reviewList: s.checkride.reviewList.includes(questionId)
          ? s.checkride.reviewList
          : [...s.checkride.reviewList, questionId],
      },
    }));
  };

  return (
    <>
      <h2>{t('ck.report.title')}</h2>
      <h3>{t('ck.report.sections')}</h3>
      {Object.keys(stats).length === 0 ? <p>{t('ck.report.empty')}</p> : null}
      <ul>
        {Object.entries(stats).map(([section, st]) => (
          <li key={section}>
            {t(`ck.section.${section}`)}: {st.average.toFixed(1)} ({st.count})
          </li>
        ))}
      </ul>

      <h3>{t('ck.report.weakest')}</h3>
      <ul className="list">
        {weakest.map((item) => {
          const q = questionById.get(item.questionId);
          if (!q) return null;
          const lang: Lang = q.section === 'english' ? 'en' : uiLang;
          const inReview = state.checkride.reviewList.includes(q.id);
          return (
            <li key={q.id} className="card">
              <p>{q.question[lang]}</p>
              <p>
                {item.score}/5
              </p>
              <button type="button" disabled={inReview} onClick={() => { addToReview(q.id); }}>
                {inReview ? t('ck.report.added') : t('ck.report.addReview')}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="row">
        <Link className="button primary" to="/checkride">
          {t('ck.report.newRound')}
        </Link>
        <Link className="button" to="/">
          {t('ck.report.home')}
        </Link>
      </div>
    </>
  );
}

