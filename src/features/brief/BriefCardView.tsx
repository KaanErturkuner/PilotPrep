import type { ReactNode } from 'react';
import { useI18n, useT } from '../../i18n/useT';
import { themeById } from './bank';
import type { BriefCard } from '../../schemas/dailyBrief';

interface Props {
  card: BriefCard;
  learned: boolean;
  onToggleLearned?: () => void;
  children?: ReactNode;
}

/** One Daily Brief card (07 §2, §6). Used on home, on the brief page and in the archive. */
export function BriefCardView({ card, learned, onToggleLearned, children }: Props) {
  const t = useT();
  const { lang } = useI18n();
  const theme = themeById.get(card.themeId);
  return (
    <section className="card brief" aria-labelledby={`brief-${card.id}`}>
      {theme !== undefined && <p className="brief-theme">{theme.name[lang]}</p>}
      <h2 id={`brief-${card.id}`}>{card.title[lang]}</h2>
      <p>{card.body[lang]}</p>
      <details>
        <summary>{t('brief.why')}</summary>
        <p>{card.whyItMatters[lang]}</p>
      </details>
      <details>
        <summary>{t('brief.asked')}</summary>
        <p>{card.howAskedInInterview[lang]}</p>
      </details>
      {onToggleLearned !== undefined && (
        <button
          type="button"
          className="brief-learn"
          aria-pressed={learned}
          onClick={onToggleLearned}
        >
          {learned ? t('brief.learned') : t('brief.learn')}
        </button>
      )}
      {children}
    </section>
  );
}
