import { useState } from 'react';
import { useT } from '../../i18n/useT';
import { useProgress } from '../../app/useProgress';
import { localDayKey } from '../../lib/date';
import type { Story } from '../../schemas/progress';
import { STORY_TAGS } from './bank';

interface Draft {
  id: string | null;
  title: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  tags: string[];
}

const EMPTY: Draft = { id: null, title: '', situation: '', task: '', action: '', result: '', tags: [] };

/** Stories are written by the candidate only (docs/05 §10). The app never fills them in. */
export function StoriesEditor() {
  const t = useT();
  const { state, update } = useProgress();
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const stories = state.checkride.stories;
  const tagLabel = (id: string) => {
    const tag = STORY_TAGS.find((x) => x.id === id);
    return tag ? tag.label[state.settings.uiLanguage] : id;
  };

  const save = () => {
    if (draft.title.trim() === '') return;
    const story: Story = {
      id: draft.id ?? `story-${Date.now().toString(36)}`,
      title: draft.title.trim(),
      situation: draft.situation,
      task: draft.task,
      action: draft.action,
      result: draft.result,
      tags: draft.tags,
      updatedAt: localDayKey(new Date()),
    };
    update((s) => {
      const rest = s.checkride.stories.filter((x) => x.id !== story.id);
      return { ...s, checkride: { ...s.checkride, stories: [...rest, story] } };
    });
    setDraft(EMPTY);
  };

  const remove = (id: string) => {
    update((s) => ({
      ...s,
      checkride: { ...s.checkride, stories: s.checkride.stories.filter((x) => x.id !== id) },
    }));
    if (draft.id === id) setDraft(EMPTY);
  };

  const edit = (story: Story) => {
    setDraft({
      id: story.id,
      title: story.title,
      situation: story.situation,
      task: story.task,
      action: story.action,
      result: story.result,
      tags: story.tags,
    });
  };

  const toggleTag = (id: string) => {
    setDraft((d) => ({ ...d, tags: d.tags.includes(id) ? d.tags.filter((x) => x !== id) : [...d.tags, id] }));
  };

  return (
    <section aria-labelledby="stories-title">
      <h2 id="stories-title">{t('ck.stories.title')}</h2>
      <p>{t('ck.stories.intro')}</p>
      {stories.length === 0 ? <p>{t('ck.stories.empty')}</p> : null}

      <ul className="list">
        {stories.map((s) => (
          <li key={s.id} className="card">
            <strong>{s.title}</strong>{' '}
            <span>{s.tags.map(tagLabel).join(', ')}</span>
            <div className="row">
              <button type="button" onClick={() => { edit(s); }}>
                {t('ck.stories.edit')}
              </button>
              <button type="button" onClick={() => { remove(s.id); }}>
                {t('ck.stories.delete')}
              </button>
            </div>
          </li>
        ))}
      </ul>

      <form
        className="card"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <h3>{draft.id ? t('ck.stories.editing') : t('ck.stories.new')}</h3>
        <label className="field">
          {t('ck.stories.titleLabel')}
          <input value={draft.title} onChange={(e) => { setDraft({ ...draft, title: e.target.value }); }} />
        </label>
        <label className="field">
          {t('ck.stories.s')}
          <textarea value={draft.situation} onChange={(e) => { setDraft({ ...draft, situation: e.target.value }); }} />
        </label>
        <label className="field">
          {t('ck.stories.t')}
          <textarea value={draft.task} onChange={(e) => { setDraft({ ...draft, task: e.target.value }); }} />
        </label>
        <label className="field">
          {t('ck.stories.a')}
          <textarea value={draft.action} onChange={(e) => { setDraft({ ...draft, action: e.target.value }); }} />
        </label>
        <label className="field">
          {t('ck.stories.r')}
          <textarea value={draft.result} onChange={(e) => { setDraft({ ...draft, result: e.target.value }); }} />
        </label>
        <fieldset>
          <legend>{t('ck.stories.tags')}</legend>
          {STORY_TAGS.map((tag) => (
            <label key={tag.id} className="choice">
              <input type="checkbox" checked={draft.tags.includes(tag.id)} onChange={() => { toggleTag(tag.id); }} />
              {tag.label[state.settings.uiLanguage]}
            </label>
          ))}
        </fieldset>
        <button type="submit" className="primary" disabled={draft.title.trim() === ''}>
          {t('ck.stories.save')}
        </button>
      </form>
    </section>
  );
}
