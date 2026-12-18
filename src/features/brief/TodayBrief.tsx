import { useEffect } from 'react';
import { Link } from 'react-router';
import { useT } from '../../i18n/useT';
import { useProgress } from '../../app/useProgress';
import { isoWeekday } from '../../lib/date';
import { pickCardForDay, toggleLearned } from '../../lib/dailyBrief';
import { briefCardById, cardRefs, themeRefs } from './bank';
import { BriefCardView } from './BriefCardView';
import { useTodayKey } from './useTodayKey';

/** Home: today's card is the first content on the page (AC-DB-1). */
export function TodayBrief() {
  const t = useT();
  const { state, update } = useProgress();
  const today = useTodayKey();
  const db = state.dailyBrief;
  const assigned = db.assignments[today];
  const valid = assigned !== undefined && briefCardById.has(assigned);

  useEffect(() => {
    if (valid) return;
    update((s) => {
      const next = pickCardForDay(today, isoWeekday(today), cardRefs, themeRefs, s.dailyBrief);
      return next === s.dailyBrief ? s : { ...s, dailyBrief: next };
    });
  }, [valid, today, update]);

  const card = assigned === undefined ? undefined : briefCardById.get(assigned);
  if (card === undefined) {
    return (
      <section className="card">
        <p>{t('brief.empty')}</p>
      </section>
    );
  }

  return (
    <BriefCardView
      card={card}
      learned={db.learned[card.id] !== undefined}
      onToggleLearned={() => {
        update((s) => toggleLearned(s, today, card.id));
      }}
    >
      <p>
        <Link to="/brief">{t('brief.quizLink')}</Link>
      </p>
    </BriefCardView>
  );
}
