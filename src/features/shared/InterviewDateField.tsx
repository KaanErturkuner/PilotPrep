import { useT } from '../../i18n/useT';
import { useProgress } from '../../app/useProgress';

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Interview date input shared by Flight Deck and Settings (A1-10, A1-11). */
export function InterviewDateField() {
  const t = useT();
  const { state, update } = useProgress();
  const value = state.settings.interviewDate ?? '';

  const set = (next: string) => {
    update((s) => {
      const settings = { ...s.settings };
      if (DAY.test(next)) settings.interviewDate = next;
      else delete settings.interviewDate;
      return { ...s, settings };
    });
  };

  return (
    <div className="field">
      <label htmlFor="interview-date">{t('deck.interviewDate')}</label>
      <div className="row">
        <input
          id="interview-date"
          type="date"
          value={value}
          onChange={(e) => {
            set(e.target.value);
          }}
        />
        {value !== '' && (
          <button
            type="button"
            className="button"
            onClick={() => {
              set('');
            }}
          >
            {t('deck.interviewDate.clear')}
          </button>
        )}
      </div>
    </div>
  );
}
