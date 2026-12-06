'use client';
import { useEffect, useState } from 'react';
import type { Entry } from '@/lib/entry';
import { copyRichFrom, copyText } from '@/lib/clipboard';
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
    const res = await copyRichFrom(() => {
      if (rendered && rendered.for === entry) {
        return { html: bodyFragment(rendered.html), plain: rendered.text };
      }
      return renderLetter(entry).then((r) => ({ html: bodyFragment(r.html), plain: r.text }));
    });
    if (res === 'rich') {
      if (soundOn) playSealSound();
      setSealed(true);
      setMsg(
        'Your letter is on the clipboard' +
          (entry.photos.length || entry.stamp || entry.signoff.image ? ', photos and all' : '') +
          '. Open a blank email below and paste into the body.',
      );
    } else if (res === 'plain') {
      setMsg('Your browser only allowed plain text, so the styling was left out. Try Share .eml or Download .eml below.');
    } else {
      setMsg('Your browser blocked the copy. Try Share .eml or Download .eml below.');
    }
  }

  function makeEmlFile(r: { html: string; text: string }) {
    const { html, images } = extractCidImages(r.html);
    const mime = buildMime({ to: okAddr ? entry.to.trim() : undefined, subject, html, text: r.text, images, unsent: true });
    const name = (formatDate(entry.date).replace(/,/g, '') || 'letter') + '.eml';
    return new File([mime], name, { type: 'message/rfc822' });
  }

  async function shareEml() {
    try {
      const file = rendered && rendered.for === entry ? makeEmlFile(rendered) : makeEmlFile(await renderLetter(entry));
      if (typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: subject || 'Pigeon Post letter' });
        say('Shared! Choose your mail app to send the styled letter with photos.');
        return;
      }
      downloadFile(file);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      say('Could not share the .eml file. Try Download .eml below.');
    }
  }

  function downloadFile(file: File) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    say('Downloaded. Open the .eml file and your mail app shows the styled letter with photos and stamp inside.');
  }

  async function eml() {
    try {
      const r = await fresh();
      downloadFile(makeEmlFile(r));
    } catch { say('Could not build the .eml file.'); }
  }

  const subj = encodeURIComponent(subject || '');
  const to = okAddr ? entry.to.trim() : '';
  const copyPath = (
    <div className="path-card" key="copy">
      <h4>Copy &amp; paste</h4>
      <div className="po-top">
        <WaxSeal sealed={sealed} disabled={!filled} onPress={seal} />
        <div className="po-text">
          <p id="poMsg" role="status" aria-live="polite">{msg}</p>
        </div>
      </div>
      <div className="po-send">
        <span className="lbl">Open</span>
        <a className="tab" target="_blank" rel="noopener" aria-disabled={!filled} href={filled ? `https://mail.google.com/mail/?view=cm&fs=1${okAddr ? `&to=${encodeURIComponent(to)}` : ''}&su=${subj}` : undefined}>Gmail <span aria-hidden="true">↗</span></a>
        <a className="tab" aria-disabled={!filled} href={filled ? `mailto:${to}?subject=${subj}` : undefined}>Mail app <span aria-hidden="true">↗</span></a>
        {mobile && (
          <button type="button" className="tab" disabled={!filled} onClick={shareEml}>
            Share .eml <span aria-hidden="true">↗</span>
          </button>
        )}
      </div>
      <p className="hint">
        {!filled
          ? 'Write something first.'
          : !okAddr
            ? 'Add your address at the top of the letter and the To line fills in for you.'
            : mobile
              ? 'Tap Seal & copy, open Mail app (or Gmail), and paste into the body.'
              : 'Paste with Ctrl+V (Cmd+V on a Mac).'}
      </p>
      {mobile && (
        <p className="note-box">
          Apple Mail keeps pasted styling and photos. The Gmail mobile app sometimes strips pasted images — if it does, use <b>Share .eml</b> to open the full letter in Mail{googleOn ? ' or send via Google below' : ''}.
        </p>
      )}
    </div>
  );

  const google = <GoogleDelivery key="google" entry={entry} subject={subject} filled={filled} say={say} highlight={mobile} />;
  return (
    <section className="po" aria-label="Post your letter">
      <svg className="paper-clip" viewBox="0 0 28 56" aria-hidden="true">
        <path d="M9 16 V40 A5 5 0 0 0 19 40 V11 A7.5 7.5 0 0 0 4 11 V38" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <div className="po-top"><div className="po-text"><h3>{googleOn && mobile ? 'Send it from your phone' : 'Seal & send'}</h3></div></div>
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
