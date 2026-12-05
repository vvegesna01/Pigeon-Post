'use client';
import { useEffect, useState } from 'react';
import type { Entry } from '@/lib/entry';
import { copyRich, copyText } from '@/lib/clipboard';
import { bodyFragment, byteLength, GMAIL_CLIP_BYTES, renderLetter } from '@/lib/render';
import { buildMime, extractCidImages } from '@/lib/mime';
import { playSealSound } from '@/lib/sound';
import { formatDate, isEmail } from '@/lib/utils';
import { useGoogleEnabled } from '../Providers';
import { GoogleDelivery } from './GoogleDelivery';
import { WaxSeal } from '../editor/WaxSeal';
import type { RenderState } from '@/lib/useRendered';

export type DeliveryPanelProps = {
  entry: Entry;
  rendered: RenderState;
  subject: string;
  filled: boolean;
  soundOn: boolean;
  say: (m: string) => void;
};

function useIsMobile() {
  const [m, setM] = useState(false);
  useEffect(() => {
    const q = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (matchMedia('(pointer: coarse)').matches && innerWidth < 900);
    setM(q());
  }, []);
  return m;
}

export function DeliveryPanel({ entry, rendered, subject, filled, soundOn, say }: DeliveryPanelProps) {
  const mobile = useIsMobile();
  const googleOn = useGoogleEnabled();
  const [sealed, setSealed] = useState(false);
  const [msg, setMsg] = useState('Press the seal to copy your letter with its styling.');
  const okAddr = isEmail(entry.to);

  // Editing the letter un-seals it.
  useEffect(() => { setSealed(false); setMsg('Press the seal to copy your letter with its styling.'); }, [entry, subject]);

  const fresh = async () => (rendered && rendered.for === entry ? rendered : { ...(await renderLetter(entry)), for: entry });
  const cidHtml = rendered ? extractCidImages(rendered.html).html : '';
  const size = byteLength(cidHtml);

  async function seal() {
    const r = await fresh();
    const res = await copyRich(bodyFragment(r.html), r.text);
    if (res === 'rich') {
      if (soundOn) playSealSound();
      setSealed(true);
      setMsg('Your letter is on the clipboard' + (entry.photos.length || entry.stamp || entry.signoff.image ? ', photos and all' : '') + '. Open a blank email below and paste into the body.');
    } else if (res === 'plain') setMsg('Your browser only allowed plain text, so the styling was left out. Use Download .eml or sign in with Google below.');
    else setMsg('Your browser blocked the copy. Use Download .eml or sign in with Google below.');
  }

  async function eml() {
    try {
      const r = await fresh();
      const { html, images } = extractCidImages(r.html);
      const blob = new Blob([buildMime({ to: okAddr ? entry.to.trim() : undefined, subject, html, text: r.text, images, unsent: true })], { type: 'message/rfc822' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = formatDate(entry.date).replace(/,/g, '') + '.eml';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      say('Downloaded. Open the .eml file and your mail app shows the styled letter with photos and stamp inside.');
    } catch { say('Could not build the .eml file.'); }
  }

  const subj = encodeURIComponent(subject || '');
  const to = okAddr ? entry.to.trim() : '';
  const copyPath = (
    <div className="path-card" key="copy">
      <h4>Copy &amp; paste (desktop)</h4>
      <div className="po-top">
        <WaxSeal sealed={sealed} disabled={!filled} onPress={seal} />
        <div className="po-text">
          <p id="poMsg" role="status" aria-live="polite">{msg}</p>
        </div>
      </div>
      <div className="po-send">
        <span className="lbl">Paste into</span>
        <a className="tab" target="_blank" rel="noopener" aria-disabled={!filled} href={filled ? `https://mail.google.com/mail/?view=cm&fs=1${okAddr ? `&to=${encodeURIComponent(to)}` : ''}&su=${subj}` : undefined}>Gmail <span aria-hidden="true">↗</span></a>
        <a className="tab" aria-disabled={!filled} href={filled ? `mailto:${to}?subject=${subj}` : undefined}>Mail app <span aria-hidden="true">↗</span></a>
      </div>
      <p className="hint">
        {!filled ? 'Write something first.' : !okAddr ? 'Add your address at the top of the letter and the To line fills in for you.' : 'Paste with Ctrl+V (Cmd+V on a Mac).'}
      </p>
      <p className="note-box">Heads up: the Gmail <b>mobile</b> apps often strip pasted styling. On a phone, use the Google sign-in method instead.</p>
    </div>
  );

  const google = <GoogleDelivery key="google" entry={entry} subject={subject} filled={filled} say={say} highlight={mobile} />;
  return (
    <section className="po" aria-label="Post your letter">
      <div className="po-top"><div className="po-text"><h3>{googleOn && mobile ? 'Send it from your phone' : 'Seal it, then paste it'}</h3></div></div>
      {googleOn ? (mobile ? [google, copyPath] : [copyPath, google]) : copyPath}
      {rendered && size > GMAIL_CLIP_BYTES && (
        <p className="warn-box">This letter&apos;s HTML is {(size / 1024).toFixed(0)}KB. Gmail clips messages over about 100KB, so try fewer photos or a shorter entry.</p>
      )}
      <details className="po-more">
        <summary>Other ways to keep it</summary>
        <div className="copy-row">
          <button type="button" className="btn-ghost" disabled={!filled} onClick={eml}>Download .eml</button>
          <button type="button" className="btn-ghost" disabled={!filled} onClick={() => copyText(subject).then((ok) => say(ok ? 'Subject copied.' : 'Could not copy. Select the subject and copy it by hand.'))}>Copy subject</button>
          <button type="button" className="btn-ghost" disabled={!filled} onClick={async () => say((await copyText((await fresh()).text)) ? 'Plain text copied.' : 'Could not copy.')}>Copy plain text</button>
        </div>
      </details>
    </section>
  );
}
