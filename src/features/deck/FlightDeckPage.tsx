import { Link } from 'react-router';
import type { ReactNode } from 'react';
import { useI18n, useT } from '../../i18n/useT';
import { useProgress } from '../../app/useProgress';
import { daysBetween, localDayKey } from '../../lib/date';
import { currentStreak, minutesInWindow, suggestedDailyGoal } from '../../lib/scoring';
import { deckComponents, deckScore, hasAnyData, topicStats } from '../../lib/deck';
import { InterviewDateField } from '../shared/InterviewDateField';
import { rfwQuestionById, rfwSubjects } from '../shared/rfwBank';
import { blackBoxCases } from '../blackbox/bank';

const BACKUP_REMINDER_DAYS = 14; // AK-38

function Tile({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card tile">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

const fmt = (v: number | null): string => (v === null ? '—' : String(Math.round(v)));

export function FlightDeckPage() {
  const t = useT();
  const { lang } = useI18n();
  const { state } = useProgress();
  const today = localDayKey(new Date());
  const days = state.activity.days;
  const streak = currentStreak(days, today);
  const weekMinutes = minutesInWindow(days, today, 7);
  const interview = state.settings.interviewDate;
  const left = interview ? daysBetween(today, interview) : null;
  const goal = suggestedDailyGoal(interview, today);
  const dueCount = Object.values(state.rfw.cards).filter((c) => c.dueDate <= today).length;
  const lastBackup = state.settings.lastBackupAt;
  const backupAge = lastBackup ? daysBetween(lastBackup, today) : null;

  const published = blackBoxCases.length;
  const score = deckScore(state, today, published);
  const parts = deckComponents(state, today, published);
  const stats = topicStats(
    state.rfw.cards,
    (qid) => rfwQuestionById.get(qid)?.subjectId,
    rfwSubjects.map((s) => s.id),
  );
  const componentLabel = {
    technical: t('deck.comp.technical'),
    interview: t('deck.comp.interview'),
    crm: t('deck.comp.crm'),
    rhythm: t('deck.comp.rhythm'),
  };

  return (
    <>
      <h2>{t('deck.title')}</h2>
      <p>{t('deck.intro')}</p>
      <div className="grid">
        <Tile title={t('deck.tile.score')}>
          {!hasAnyData(state) && <p>{t('deck.score.nodata')}</p>}
          {hasAnyData(state) && (
            <>
              <p className="big">{fmt(score.score)}</p>
              <ul>
                {(['technical', 'interview', 'crm', 'rhythm'] as const).map((k) => (
                  <li key={k}>
                    {componentLabel[k]}: {fmt(parts[k])}
                  </li>
                ))}
              </ul>
              {score.missing.length > 0 && (
                <p>
                  {t('deck.missing', {
                    names: score.missing.map((k) => componentLabel[k]).join(', '),
                  })}
                </p>
              )}
            </>
          )}
        </Tile>

        <Tile title={t('deck.tile.heatmap')}>
          {stats.every((s) => s.answered === 0) && <p>{t('deck.heatmap.nodata')}</p>}
          <ul className="heatmap">
            {rfwSubjects.map((subject) => {
              const s = stats.find((x) => x.subjectId === subject.id);
              const rate = s?.rate ?? null;
              return (
                <li key={subject.id}>
                  <span>{subject.name[lang]}</span>{' '}
                  {rate === null ? (
                    <span>{t('deck.heatmap.notstarted')}</span>
                  ) : (
                    <>
                      <span
                        className="heat-bar"
                        style={{ width: `${String(rate)}%` }}
                        aria-hidden="true"
                      />
                      <span>{t('deck.heatmap.rate', { rate, n: s?.answered ?? 0 })}</span>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </Tile>

        <Tile title={t('deck.tile.due')}>
          <p className="big">{dueCount}</p>
          <p>{dueCount === 0 ? t('deck.due.none') : t('deck.due.count', { n: dueCount })}</p>
        </Tile>

        <Tile title={t('deck.tile.streak')}>
          <p className="big">{streak}</p>
          <p>{t('deck.streak.value', { streak, minutes: weekMinutes })}</p>
          <p>{t('deck.goal', { n: goal })}</p>
        </Tile>

        <Tile title={t('deck.tile.countdown')}>
          {left === null && <p>{t('deck.countdown.add')}</p>}
          {left !== null && left >= 0 && (
            <>
              <p className="big">{left}</p>
              <p>{t('deck.countdown.days', { n: left })}</p>
            </>
          )}
          {left !== null && left < 0 && <p>{t('deck.countdown.past')}</p>}
          <InterviewDateField />
        </Tile>

        <Tile title={t('deck.tile.backup')}>
          {lastBackup === undefined && <p>{t('deck.backup.none')}</p>}
          {lastBackup !== undefined && <p>{t('deck.backup.last', { date: lastBackup })}</p>}
          {backupAge !== null && backupAge >= BACKUP_REMINDER_DAYS && (
            <p className="notice" role="status">
              {t('deck.backup.old')}
            </p>
          )}
          <p>
            <Link to="/settings">{t('deck.backup.link')}</Link>
          </p>
        </Tile>
      </div>
    </>
  );
}
