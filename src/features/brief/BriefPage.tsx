import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useI18n, useT } from '../../i18n/useT';
import { useProgress } from '../../app/useProgress';
import { isoWeekday } from '../../lib/date';
import {
  finishMiniTest,
  pickCardForDay,
  toggleLearned,
  type MiniTestAnswer,
} from '../../lib/dailyBrief';
import type { RfwQuestion } from '../../schemas/rfw';
import { briefCardById, cardRefs, rfwQuestionById, themeRefs } from './bank';
import { BriefCardView } from './BriefCardView';
import { useTodayKey } from './useTodayKey';

/** Brief page: today's card, learned mark, and the 3-question mini test (07 §4). */
export function BriefPage() {
  const t = useT();
  const { state, update } = useProgress();
  const today = useTodayKey();

  useEffect(() => {
    if (state.dailyBrief.assignments[today] !== undefined) return;
    update((s) => {
      const next = pickCardForDay(today, isoWeekday(today), cardRefs, themeRefs, s.dailyBrief);
      return next === s.dailyBrief ? s : { ...s, dailyBrief: next };
    });
  }, [state.dailyBrief.assignments, today, update]);

  const db = state.dailyBrief;
  const assigned = db.assignments[today];
  const card = assigned === undefined ? undefined : briefCardById.get(assigned);
  if (card === undefined) {
    return (
      <section className="card">
        <p>{t('brief.empty')}</p>
      </section>
    );
  }
  const questions = card.linkedQuestionIds
    .map((id) => rfwQuestionById.get(id))
    .filter((q): q is RfwQuestion => q !== undefined);
  const todayResult = db.quizResults[today];

  return (
    <>
      <BriefCardView
        card={card}
        learned={db.learned[card.id] !== undefined}
        onToggleLearned={() => {
          update((s) => toggleLearned(s, today, card.id));
        }}
      />
      <MiniTest key={card.id} questions={questions} day={today} />
      {todayResult !== undefined && (
        <p className="notice" role="status">
          {t('brief.mini.result', { correct: todayResult.correct, total: todayResult.total })}
        </p>
      )}
      <p>
        <Link to="/brief/archive">{t('brief.archive')}</Link>
      </p>
    </>
  );
}

function judge(q: RfwQuestion, picked: string): boolean {
  switch (q.type) {
    case 'mcq':
    case 'visual':
      return picked === q.correctOptionId;
    case 'true-false':
      return (picked === 'true') === q.answer;
    case 'calc': {
      const value = Number(picked.replace(',', '.'));
      return (
        q.answer !== undefined &&
        Number.isFinite(value) &&
        Math.abs(value - q.answer) <= q.tolerance
      );
    }
  }
}

function isAnswerable(q: RfwQuestion, picked: string): boolean {
  if (q.type !== 'calc') return picked !== '';
  return picked.trim() !== '' && Number.isFinite(Number(picked.replace(',', '.')));
}

function MiniTest({ questions, day }: { questions: RfwQuestion[]; day: string }) {
  const t = useT();
  const { lang } = useI18n();
  const { update } = useProgress();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState('');
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<MiniTestAnswer[]>([]);
  const total = questions.length;
  const q = questions[index];
  const done = total > 0 && (index >= total || q === undefined);

  useEffect(() => {
    if (!done) return;
    update((s) => finishMiniTest(s, day, answers, new Date().toISOString()));
  }, [done, answers, day, update]);

  if (total === 0) return null;

  if (done) {
    const missed = answers.filter((a) => !a.correct).length;
    const correct = total - missed;
    return (
      <section className="card" aria-labelledby="mini-done">
        <h2 id="mini-done">{t('brief.mini.title')}</h2>
        <p>{t('brief.mini.result', { correct, total })}</p>
        <p>{missed > 0 ? t('brief.mini.added', { n: missed }) : t('brief.mini.noneAdded')}</p>
      </section>
    );
  }
  if (q === undefined) return null;

  const choose = (value: string) => {
    if (checked) return;
    setPicked(value);
  };
  const isLast = index === total - 1;
  const correctNow = checked && judge(q, picked);

  return (
    <section className="card" aria-labelledby="mini-title">
      <h2 id="mini-title">{t('brief.mini.title')}</h2>
      <p>{t('brief.mini.progress', { n: index + 1, total })}</p>
      {q.type === 'visual' && q.visual.text !== undefined && (
        <pre className="brief-visual">{q.visual.text}</pre>
      )}
      <p>{q.prompt[lang]}</p>

      {(q.type === 'mcq' || q.type === 'visual') && (
        <div className="brief-options">
          {q.options.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={picked === o.id}
              onClick={() => {
                choose(o.id);
              }}
            >
              {o.text[lang]}
            </button>
          ))}
        </div>
      )}

      {q.type === 'true-false' && (
        <div className="brief-options">
          {(['true', 'false'] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={picked === v}
              onClick={() => {
                choose(v);
              }}
            >
              {v === 'true' ? t('brief.mini.tfTrue') : t('brief.mini.tfFalse')}
            </button>
          ))}
        </div>
      )}

      {q.type === 'calc' && (
        <label className="brief-calc">
          {t('brief.mini.calcLabel')} ({q.unit})
          <input
            type="text"
            inputMode="decimal"
            value={picked}
            disabled={checked}
            onChange={(e) => {
              setPicked(e.target.value);
            }}
          />
        </label>
      )}

      {!checked ? (
        <button
          type="button"
          disabled={!isAnswerable(q, picked)}
          onClick={() => {
            setChecked(true);
          }}
        >
          {t('brief.mini.check')}
        </button>
      ) : (
        <>
          <p role="status">{correctNow ? t('brief.mini.right') : t('brief.mini.wrong')}</p>
          <p>{q.explanation[lang]}</p>
          <button
            type="button"
            onClick={() => {
              setAnswers((prev) => [...prev, { questionId: q.id, correct: correctNow }]);
              setIndex((i) => i + 1);
              setPicked('');
              setChecked(false);
            }}
          >
            {isLast ? t('brief.mini.finish') : t('brief.mini.next')}
          </button>
        </>
      )}
    </section>
  );
}
