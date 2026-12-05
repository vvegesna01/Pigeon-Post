'use client';
import { useState } from 'react';
import { signIn, signOut, useSession } from 'next-auth/react';
import type { Entry } from '@/lib/entry';

const SEND = 'https://www.googleapis.com/auth/gmail.send';
const COMPOSE = 'https://www.googleapis.com/auth/gmail.compose';
const DRAFTS = process.env.NEXT_PUBLIC_ENABLE_DRAFTS === '1';

export function GoogleDelivery({ entry, subject, filled, say, highlight }: { entry: Entry; subject: string; filled: boolean; say: (m: string) => void; highlight: boolean }) {
  const { data: session, status } = useSession();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [link, setLink] = useState('');
  const ok = !!session && !session.error && session.scopes?.includes(SEND);

  async function send() {
    setBusy(true);
    setNote('Sending…');
    try {
      const res = await fetch('/api/gmail/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...entry, subject }) });
      const j = await res.json();
      setNote(res.ok ? `Sent to ${j.to}. Check your inbox.` : j.error || 'Could not send.');
      if (res.ok) say('Sent! It should be in your inbox in a moment.');
    } catch {
      setNote('Network error. Try again.');
    }
    setBusy(false);
  }

  async function draft() {
    setBusy(true);
    setNote('Creating draft…');
    setLink('');
    try {
      const res = await fetch('/api/gmail/draft', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...entry, subject }) });
      const j = await res.json();
      setNote(res.ok ? 'Draft saved in Gmail.' : j.error || 'Could not create the draft.');
      if (res.ok) setLink(j.link);
    } catch {
      setNote('Network error. Try again.');
    }
    setBusy(false);
  }

  return (
    <div className="path-card">
      <h4>Send via your Google account {highlight && <span className="mono" style={{ color: 'var(--accent)' }}>· recommended</span>}</h4>
      <p className="hint">Delivers the finished letter straight to your own inbox, styling intact. Best on mobile. We only ask to send email as you; nothing is read or stored.</p>
      <div className="po-send">
        {ok ? (
          <>
            <button type="button" className="btn-primary" disabled={!filled || busy} onClick={send}>Send to {session!.user?.email}</button>
            {DRAFTS && session!.scopes?.includes(COMPOSE) && <button type="button" className="btn-ghost" disabled={!filled || busy} onClick={draft}>Save as Gmail draft</button>}
            <button type="button" className="linkbtn" onClick={() => signOut({ redirect: false })}>Sign out</button>
          </>
        ) : (
          <button type="button" className="btn-primary" disabled={status === 'loading'} onClick={() => signIn('google')}>Sign in with Google</button>
        )}
      </div>
      {session?.error && <p className="warn-box">Your Google session expired. Sign in again.</p>}
      {note && <p className="hint" role="status">{note}{link && <> <a className="linkbtn" href={link} target="_blank" rel="noopener">Open in Gmail ↗</a></>}</p>}
    </div>
  );
}
