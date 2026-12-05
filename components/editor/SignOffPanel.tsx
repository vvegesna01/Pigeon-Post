'use client';
import type { Entry } from '@/lib/entry';
import { getTheme } from '@/lib/themes';
import { loadImage, toIcon } from '@/lib/image';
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
