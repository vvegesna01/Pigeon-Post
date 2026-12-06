'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Entry } from '@/lib/entry';
import { MOODS, WEATHERS } from '@/lib/entry';
import { extractClipboardImages } from '@/lib/clipboard';
import { getTheme } from '@/lib/themes';
import { wordCount } from '@/lib/utils';
import { TagInput } from './TagInput';

type Props = {
  entry: Entry;
  onChange: (patch: Partial<Entry>) => void;
  onPastePhotos?: (files: File[]) => void;
  savedNote: string;
  onNewEntry: () => void;
};

/** Wraps the selection (or a line prefix) the way a markdown toolbar would. */
function applyFormat(ta: HTMLTextAreaElement, kind: 'bold' | 'italic' | 'h2' | 'quote' | 'ul' | 'ol'): string {
  const { value, selectionStart: s, selectionEnd: e } = ta;
  const sel = value.slice(s, e);
  if (kind === 'bold' || kind === 'italic') {
    const m = kind === 'bold' ? '**' : '*';
    const next = value.slice(0, s) + m + (sel || (kind === 'bold' ? 'bold' : 'italic')) + m + value.slice(e);
    return next;
  }
  const prefix = kind === 'h2' ? '## ' : kind === 'quote' ? '> ' : kind === 'ul' ? '- ' : '1. ';
  const lineStart = value.lastIndexOf('\n', s - 1) + 1;
  const lineEndIdx = value.indexOf('\n', e);
  const lineEnd = lineEndIdx === -1 ? value.length : lineEndIdx;
  const block = value.slice(lineStart, lineEnd).split('\n').map((l, i) => (kind === 'ol' ? `${i + 1}. ` : prefix) + l).join('\n');
  return value.slice(0, lineStart) + block + value.slice(lineEnd);
}

export function EntryForm({ entry, onChange, onPastePhotos, savedNote, onNewEntry }: Props) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const [armed, setArmed] = useState(false);
  const theme = getTheme(entry.tpl);
  const n = wordCount(entry.text);

  const grow = () => {
    const el = ta.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  };
  useLayoutEffect(grow, [entry.text]);
  useEffect(() => {
    window.addEventListener('resize', grow);
    return () => window.removeEventListener('resize', grow);
  }, []);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);

  const fmt = (k: Parameters<typeof applyFormat>[1]) => {
    if (!ta.current) return;
    onChange({ text: applyFormat(ta.current, k) });
    ta.current.focus();
  };

  return (
    <>
      <span className="lbl">Today&apos;s page</span>
      <input id="title" className="title-input" type="text" placeholder="Title (optional)" maxLength={120} autoComplete="off" value={entry.title} onChange={(e) => onChange({ title: e.target.value })} />

      <div className="meta-row">
        <div>
          <label className="lbl" htmlFor="date">Date</label>
          <input id="date" className="date-input" type="date" value={entry.date} onChange={(e) => e.target.value && onChange({ date: e.target.value })} />
        </div>
        <div className="grow">
          <label className="lbl" htmlFor="loc">Location</label>
          <input id="loc" className="box-input" type="text" placeholder="Where are you writing from?" maxLength={80} autoComplete="off" value={entry.loc} onChange={(e) => onChange({ loc: e.target.value })} />
        </div>
      </div>

      <div className="sel-row">
        <div>
          <label className="lbl" htmlFor="mood">Mood</label>
          <select id="mood" className="box-input" value={entry.mood} onChange={(e) => onChange({ mood: e.target.value })}>
            <option value="">—</option>
            {MOODS.map((m) => <option key={m}>{m}</option>)}
          </select>
        </div>
        <div>
          <label className="lbl" htmlFor="weather">Weather</label>
          <select id="weather" className="box-input" value={entry.weather} onChange={(e) => onChange({ weather: e.target.value })}>
            <option value="">—</option>
            {WEATHERS.map((m) => <option key={m}>{m}</option>)}
          </select>
        </div>
      </div>

      <TagInput tags={entry.tags} onChange={(tags) => onChange({ tags })} />

      <div className="fmt-bar" role="toolbar" aria-label="Formatting">
        <button type="button" className="pill-btn" aria-label="Bold" onClick={() => fmt('bold')}><b>B</b></button>
        <button type="button" className="pill-btn" aria-label="Italic" onClick={() => fmt('italic')}><i>I</i></button>
        <button type="button" className="pill-btn" aria-label="Heading" onClick={() => fmt('h2')}>H2</button>
        <button type="button" className="pill-btn" aria-label="Quote" onClick={() => fmt('quote')}>“ ”</button>
        <button type="button" className="pill-btn" aria-label="Bulleted list" onClick={() => fmt('ul')}>• List</button>
        <button type="button" className="pill-btn" aria-label="Numbered list" onClick={() => fmt('ol')}>1. List</button>
      </div>
      <textarea
        ref={ta}
        id="text"
        className="page"
        aria-label="Your entry"
        spellCheck
        placeholder={theme.placeholder}
        value={entry.text}
        onChange={(e) => onChange({ text: e.target.value })}
        onPaste={(e) => {
          if (!onPastePhotos) return;
          const imgs = extractClipboardImages(e.clipboardData);
          if (imgs.length) {
            e.preventDefault();
            onPastePhotos(imgs);
          }
        }}
      />

      <div className="page-foot">
        <span className="mono">{n} {n === 1 ? 'word' : 'words'}</span>
        <span>
          <span className="mono">{savedNote} </span>
          <button
            type="button"
            className="linkbtn"
            onClick={() => {
              if (!armed) return setArmed(true);
              setArmed(false);
              onNewEntry();
            }}
          >
            {armed ? 'Tap again to clear this entry' : 'New entry'}
          </button>
        </span>
      </div>
    </>
  );
}
