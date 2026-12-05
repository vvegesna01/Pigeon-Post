'use client';
import { useState } from 'react';
import { cleanTag } from '@/lib/utils';

export function TagInput({ tags, onChange, max = 8 }: { tags: string[]; onChange: (t: string[]) => void; max?: number }) {
  const [draft, setDraft] = useState('');
  const commit = () => {
    const t = cleanTag(draft);
    setDraft('');
    if (!t || tags.includes(t) || tags.length >= max) return;
    onChange([...tags, t]);
  };
  return (
    <div className="tagfield">
      <label className="lbl" htmlFor="tagAdd">Tags</label>
      <div className="tags-box">
        <span className="taglist">
          {tags.map((t) => (
            <button key={t} type="button" className="chip" aria-label={`Remove tag ${t}`} onClick={() => onChange(tags.filter((x) => x !== t))}>
              <span>#{t}</span>
              <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 1l8 8M9 1l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </button>
          ))}
        </span>
        <input
          id="tagAdd"
          className="tag-add"
          type="text"
          placeholder="Type a tag, press Enter"
          maxLength={24}
          autoComplete="off"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              commit();
            } else if (e.key === 'Backspace' && !draft && tags.length) onChange(tags.slice(0, -1));
          }}
        />
      </div>
    </div>
  );
}
