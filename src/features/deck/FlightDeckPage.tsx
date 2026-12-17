import { Link } from 'react-router';
import type { ReactNode } from 'react';
import { useT } from '../../i18n/useT';
import { useProgress } from '../../app/useProgress';
import { daysBetween, localDayKey } from '../../lib/date';
import { currentStreak, minutesInWindow, suggestedDailyGoal } from '../../lib/scoring';
import { InterviewDateField } from '../shared/InterviewDateField';

const BACKUP_REMINDER_DAYS = 14; // AK-38

function Tile({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card tile">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

export function FlightDeckPage() {
  const t = useT();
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

  return (
    <>
      <h2>{t('deck.title')}</h2>
      <p>{t('deck.intro')}</p>
      <div className="grid">
        <Tile title={t('deck.tile.score')}>
          <p className="big">—</p>
          <p>{t('deck.score.nodata')}</p>
        </Tile>

        <Tile title={t('deck.tile.heatmap')}>
          <p>{t('deck.heatmap.nodata')}</p>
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
