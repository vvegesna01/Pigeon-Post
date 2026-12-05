'use client';
import type { Entry } from '@/lib/entry';
import { getTheme } from '@/lib/themes';
import { loadImage, toIcon } from '@/lib/image';
import { useEffect, useState } from 'react';
import { SEAL_STYLES, sealPng } from '@/lib/canvas/seal';
import { Drawer } from '../ui/Drawer';

export type Icon = { id: string; url: string };
const MAX_ICONS = 12;

export function SignOffPanel({
  signoff,
  tpl,
  icons,
  iconId,
  onSignoff,
  onIcons,
  onPick,
  say,
}: {
  signoff: Entry['signoff'];
  tpl: string;
  icons: Icon[];
  iconId: string;
  onSignoff: (p: Partial<Entry['signoff']>) => void;
  onIcons: (list: Icon[], pick?: string) => void;
  onPick: (id: string) => void;
  say: (m: string) => void;
}) {
  const orn = getTheme(tpl).ornaments;
  const [sealText, setSealText] = useState('');
  const [sealStyle, setSealStyle] = useState(SEAL_STYLES[0].id);
  const style = SEAL_STYLES.find((s) => s.id === sealStyle)!;
  const [preview, setPreview] = useState<string>();
  useEffect(() => setPreview(sealPng(sealText, style, 128)), [sealText, style]);
  const addSeal = () => {
    if (icons.length >= MAX_ICONS) return say('You can keep up to 12 icons. Delete one to add another.');
    const id = 'i' + Date.now().toString(36);
    onIcons([...icons, { id, url: sealPng(sealText, style) }], id);
    say('Wax seal added and selected as your sign-off.');
  };

  async function add(files: FileList) {
    let list = Array.from(files);
    const room = MAX_ICONS - icons.length;
    if (room <= 0) return say('You can keep up to 12 icons. Delete one to add another.');
    if (list.length > room) list = list.slice(0, room);
    const next = [...icons];
    let failed = 0;
    for (const f of list) {
      try {
        next.push({ id: 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), url: toIcon(await loadImage(f)) });
      } catch { failed++; }
    }
    onIcons(next, !iconId && next.length > icons.length ? next[icons.length].id : undefined);
    say(`${next.length - icons.length} added.` + (failed ? ` ${failed} could not be read.` : ''));
  }

  return (
    <Drawer title="Sign-off" badge={signoff.image ? '· icon on' : ''}>
      <div className="sel-row">
        <div>
          <label className="lbl" htmlFor="closing">Closing</label>
          <input id="closing" className="box-input" type="text" maxLength={80} placeholder={orn?.defaultClosing || 'e.g. Until tomorrow,'} value={signoff.closing} onChange={(e) => onSignoff({ closing: e.target.value })} />
        </div>
        <div>
          <label className="lbl" htmlFor="signame">Name</label>
          <input id="signame" className="box-input" type="text" maxLength={80} placeholder={orn?.defaultName || 'Your name'} value={signoff.name} onChange={(e) => onSignoff({ name: e.target.value })} />
        </div>
      </div>
      <div className="pfield">
        <label className="lbl" htmlFor="ps">P.S.</label>
        <textarea id="ps" className="small" rows={2} maxLength={500} placeholder="An afterthought for future you" value={signoff.ps} onChange={(e) => onSignoff({ ps: e.target.value })} />
      </div>
      <p className="hint">Upload small icons, like a set of flowers. Pick one and it sits in the sign-off, placed to suit the template. Transparent PNGs look best.</p>
      <div className="photo-bar">
        <label className="btn-ghost filebtn">
          Add icons
          <input type="file" accept="image/*" multiple onChange={(e) => { if (e.target.files?.length) void add(e.target.files); e.target.value = ''; }} />
        </label>
        <span className="mono">Saved on this device. Up to {MAX_ICONS}.</span>
      </div>
      <div className="stamp-cur" style={{ marginTop: 0 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="seal-preview" alt="Wax seal preview" src={preview} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1, minWidth: 0 }}>
          <label className="lbl" htmlFor="sealText">Wax seal (1–2 characters)</label>
          <input id="sealText" className="box-input" maxLength={2} placeholder="e.g. K or ✿" value={sealText} onChange={(e) => setSealText(e.target.value)} />
          <div className="seg" role="group" aria-label="Seal colour">
            {SEAL_STYLES.map((st) => <button key={st.id} type="button" className="pill-btn" aria-pressed={sealStyle === st.id} onClick={() => setSealStyle(st.id)}>{st.name}</button>)}
          </div>
          <div><button type="button" className="btn-primary" onClick={addSeal}>Add seal as sign-off</button></div>
        </div>
      </div>
      {icons.length > 0 && (
        <div className="icons" role="group" aria-label="Sign-off icon">
          <div className="icon">
            <button type="button" className="icon-pick none" aria-pressed={!iconId} onClick={() => onPick('')}>None</button>
          </div>
          {icons.map((ic, i) => (
            <div className="icon" key={ic.id}>
              <button type="button" className="icon-pick" aria-label={`Sign-off icon ${i + 1}`} aria-pressed={iconId === ic.id} onClick={() => onPick(ic.id)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ic.url} alt="" />
              </button>
              <button type="button" className="icon-x" aria-label={`Delete icon ${i + 1}`} onClick={() => onIcons(icons.filter((z) => z.id !== ic.id), iconId === ic.id ? '' : undefined)}>×</button>
            </div>
          ))}
        </div>
      )}
    </Drawer>
  );
}
