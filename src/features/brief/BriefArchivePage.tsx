import { useI18n, useT } from '../../i18n/useT';
import { useProgress } from '../../app/useProgress';
import { briefCardById } from './bank';
import { BriefCardView } from './BriefCardView';

/** Archive: every card that was assigned so far, newest first (07 §4). */
export function BriefArchivePage() {
  const t = useT();
  const { lang } = useI18n();
  const { state } = useProgress();
  const db = state.dailyBrief;
  const entries = Object.entries(db.assignments)
    .sort(([a], [b]) => b.localeCompare(a))
    .flatMap(([day, cardId]) => {
      const card = briefCardById.get(cardId);
      return card === undefined ? [] : [{ day, card }];
    });

  return (
    <>
      <h2>{t('brief.archive')}</h2>
      {entries.length === 0 && (
        <section className="card">
          <p>{t('brief.archive.empty')}</p>
        </section>
      )}
      <ul className="brief-archive">
        {entries.map(({ day, card }) => (
          <li key={day}>
            <details>
              <summary>
                {day} · {card.title[lang]}
              </summary>
              <BriefCardView card={card} learned={db.learned[card.id] !== undefined} />
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
