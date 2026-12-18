import { Link } from 'react-router';
import { useI18n, useT } from '../../i18n/useT';
import { useProgress } from '../../app/useProgress';
import { useTodayKey } from '../brief/useTodayKey';
import { daysBetween, localDayKey } from '../../lib/date';
import { suggestedDailyGoal } from '../../lib/scoring';
import { topicStats, weakestTopic } from '../../lib/deck';
import { buildDailyPlan, type PlanItem } from '../../lib/plan';
import { rfwQuestionById, rfwSubjects } from '../shared/rfwBank';

const LINKS: Record<PlanItem['id'], string> = {
  brief: '/brief',
  review: '/rfw',
  topic: '/rfw',
  checkride: '/checkride',
  extra: '/rfw',
  case: '/blackbox',
};

/** Home: today's plan (09 §5). Items link to the module that does the work. */
export function TodayPlan() {
  const t = useT();
  const { lang } = useI18n();
  const { state } = useProgress();
  const today = useTodayKey();
  const db = state.dailyBrief;
  const assigned = db.assignments[today];
  const subjectIds = rfwSubjects.map((s) => s.id);
  const weakest = weakestTopic(
    topicStats(state.rfw.cards, (qid) => rfwQuestionById.get(qid)?.subjectId, subjectIds),
  );
  const lastCaseDay = Object.values(state.blackBox.cases)
    .map((c) => c.completedAt)
    .filter((d): d is string => d !== undefined)
    .reduce<string | undefined>((max, d) => (max === undefined || d > max ? d : max), undefined);
  const goal = suggestedDailyGoal(state.settings.interviewDate, today);

  const items = buildDailyPlan({
    goalMinutes: goal,
    briefLearnedToday: assigned !== undefined && db.learned[assigned] === today,
    dueCount: Object.values(state.rfw.cards).filter((c) => c.dueDate <= today).length,
    weakestSubjectId: weakest?.subjectId ?? null,
    checkrideDoneToday: state.checkride.sessions.some(
      (s) => localDayKey(new Date(s.startedAt)) === today,
    ),
    daysSinceCase:
      lastCaseDay === undefined ? null : daysBetween(localDayKey(new Date(lastCaseDay)), today),
  });

  const label = (item: PlanItem): string => {
    switch (item.id) {
      case 'brief':
        return t('plan.item.brief');
      case 'review':
        return t('plan.item.review', { n: item.count ?? 0 });
      case 'topic': {
        const name = rfwSubjects.find((s) => s.id === item.subjectId)?.name[lang] ?? '';
        return t('plan.item.topic', { subject: name });
      }
      case 'checkride':
        return t('plan.item.checkride');
      case 'extra':
        return t('plan.item.extra');
      case 'case':
        return t('plan.item.case');
    }
  };

  return (
    <section className="card" aria-labelledby="plan-title">
      <h2 id="plan-title">{t('home.plan.title')}</h2>
      <p>{t('plan.goal', { n: goal })}</p>
      <ul className="plan-list">
        {items.map((item) => (
          <li key={item.id}>
            <Link to={LINKS[item.id]}>{label(item)}</Link>{' '}
            <span>{t('plan.minutes', { n: item.minutes })}</span>
            {item.done && <span> · {t('plan.done')}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
