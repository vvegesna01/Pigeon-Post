'use client';
import { useCallback, useRef, useState } from 'react';
import type { Entry } from '@/lib/entry';

export type LetterPreviewProps = {
  entry: Entry;
  html: string | null;
  filled: boolean;
  subject: string;
  subjectTouched: boolean;
  onSubject: (s: string) => void;
  onResetSubject: () => void;
  onTo: (s: string) => void;
};

export function LetterPreview({ entry, html, filled, subject, subjectTouched, onSubject, onResetSubject, onTo }: LetterPreviewProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(480);
  const [phone, setPhone] = useState(false);

  const measure = useCallback(() => {
    const d = frame.current?.contentDocument;
    if (d?.documentElement) setHeight(Math.max(200, d.documentElement.scrollHeight));
  }, []);

  return (
    <section className="letter" aria-label="Your letter">
      <span className="paper-tape" aria-hidden="true" />
      <div className="lt-line">
        <label className="lbl" htmlFor="to">To</label>
        <input id="to" className="line-input" type="email" inputMode="email" autoComplete="email" placeholder="your-address@example.com" value={entry.to} onChange={(e) => onTo(e.target.value)} />
      </div>
      <div className="lt-line">
        <label className="lbl" htmlFor="subject">Subject</label>
        <div className="subj-row">
          <input id="subject" className="line-input" type="text" autoComplete="off" value={subject} onChange={(e) => onSubject(e.target.value)} />
          {subjectTouched && <button type="button" className="linkbtn" onClick={onResetSubject}>Auto</button>}
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        {!filled ? <span className="sample-badge">Example. Your entry replaces this.</span> : <span />}
        <div className="seg" role="group" aria-label="Preview width">
          <button type="button" className="pill-btn" aria-pressed={phone} onClick={() => setPhone(true)}>375</button>
          <button type="button" className="pill-btn" aria-pressed={!phone} onClick={() => setPhone(false)}>600</button>
        </div>
      </div>
      <div className={`lt-body${filled ? '' : ' is-sample'}`} style={{ display: 'flex', justifyContent: 'center' }}>
        <iframe
          ref={frame}
          title="Letter preview"
          className="preview-frame"
          sandbox="allow-same-origin"
          srcDoc={html ?? ''}
          onLoad={measure}
          style={{ height, maxWidth: phone ? 375 : '100%' }}
        />
      </div>
    </section>
  );
}
