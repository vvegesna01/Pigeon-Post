'use client';
import type { Entry } from '@/lib/entry';

export type LetterPreviewProps = {
  entry: Entry;
  filled: boolean;
  subject: string;
  subjectTouched: boolean;
  onSubject: (s: string) => void;
  onResetSubject: () => void;
  onTo: (s: string) => void;
};

export function LetterPreview({ entry, filled, subject, subjectTouched, onSubject, onResetSubject, onTo }: LetterPreviewProps) {
  return (
    <section className="letter" aria-label="Your letter">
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
      {!filled && <span className="sample-badge">Example. Your entry replaces this.</span>}
      <div className="lt-body" tabIndex={0} aria-label="Letter preview">
        <pre style={{ whiteSpace: 'pre-wrap' }}>{entry.text}</pre>
      </div>
    </section>
  );
}
