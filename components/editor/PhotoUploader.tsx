'use client';
import { useState } from 'react';
import type { Photo } from '@/lib/entry';
import { compressPhoto, loadImage } from '@/lib/image';
import { Drawer } from '../ui/Drawer';

const MAX = 8;

export function PhotoUploader({
  photos,
  onChange,
  onMakeStamp,
  say,
}: {
  photos: Photo[];
  onChange: (p: Photo[]) => void;
  onMakeStamp: (src: string) => void;
  say: (m: string) => void;
}) {
  const [busy, setBusy] = useState(false);

  async function add(files: FileList) {
    let list = Array.from(files);
    const room = MAX - photos.length;
    if (room <= 0) return say('You can add up to 8 photos.');
    let note = '';
    if (list.length > room) {
      list = list.slice(0, room);
      note = ` Only the first ${room} fit. The limit is 8.`;
    }
    setBusy(true);
    say('Resizing…');
    const next = [...photos];
    let failed = 0;
    for (const f of list) {
      try {
        const img = await loadImage(f);
        next.push({ id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), src: compressPhoto(img), caption: '' });
      } catch {
        failed++;
      }
    }
    const added = next.length - photos.length;
    onChange(next);
    setBusy(false);
    say((added ? `${added} ${added === 1 ? 'photo' : 'photos'} added and resized.` : '') + (failed ? ` ${failed} could not be read. Try JPEG or PNG.` : '') + note);
  }

  return (
    <Drawer title="Add photos" badge={photos.length ? `(${photos.length})` : ''}>
      <div className="photo-bar">
        <label className="btn-ghost filebtn">
          Choose photos
          <input type="file" accept="image/*" multiple disabled={busy} onChange={(e) => { if (e.target.files?.length) void add(e.target.files); e.target.value = ''; }} />
        </label>
        <span className="mono">{photos.length ? `${photos.length} of ${MAX} added. ` : ''}Resized to 760px for email. Up to {MAX}.</span>
      </div>
      <div className="thumbs">
        {photos.map((p, i) => (
          <div className="thumb-wrap" key={p.id}>
            <div className="thumb">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt={p.caption || `Photo ${i + 1}`} />
              <button type="button" className="thumb-x" aria-label={`Remove photo ${i + 1}`} onClick={() => onChange(photos.filter((x) => x.id !== p.id))}>×</button>
              <button type="button" className="thumb-mk" aria-label={`Make a stamp from photo ${i + 1}`} onClick={() => onMakeStamp(p.src)}>Stamp</button>
            </div>
            <input className="box-input" style={{ fontSize: '0.78rem', padding: '4px 8px' }} type="text" maxLength={160} placeholder="Caption" aria-label={`Caption for photo ${i + 1}`} value={p.caption} onChange={(e) => onChange(photos.map((x) => (x.id === p.id ? { ...x, caption: e.target.value } : x)))} />
          </div>
        ))}
      </div>
    </Drawer>
  );
}
