'use client';
import { useState } from 'react';
import type { Photo } from '@/lib/entry';
import { readClipboardImages } from '@/lib/clipboard';
import { ingestPhotos, MAX_PHOTOS } from '@/lib/image';
import { Drawer } from '../ui/Drawer';

export function PhotoUploader({
  photos,
  onChange,
  onMakeStamp,
  open,
  onOpenChange,
  say,
}: {
  photos: Photo[];
  onChange: (p: Photo[]) => void;
  onMakeStamp: (src: string) => void;
  open?: boolean;
  onOpenChange?: (o: boolean) => void;
  say: (m: string) => void;
}) {
  const [busy, setBusy] = useState(false);

  async function add(files: Iterable<Blob>) {
    setBusy(true);
    say('Resizing…');
    const res = await ingestPhotos(files, photos, MAX_PHOTOS);
    onChange(res.photos);
    setBusy(false);
    if (res.message) say(res.message);
  }

  async function pastePhoto() {
    if (photos.length >= MAX_PHOTOS) return say(`You can add up to ${MAX_PHOTOS} photos.`);
    const res = await readClipboardImages();
    if (res.status === 'ok') return void add(res.files);
    if (res.status === 'empty') return say('No photo found on your clipboard. Copy a photo first, or tap Choose photos.');
    if (res.status === 'denied') return say('Clipboard access was cancelled. Allow Paste when prompted, or tap Choose photos.');
    say('Direct clipboard read is not available here — paste into the entry box or tap Choose photos.');
  }

  return (
    <Drawer title="Add photos" badge={photos.length ? `(${photos.length})` : ''} open={open} onOpenChange={onOpenChange}>
      <div className="photo-bar">
        <label className="btn-ghost filebtn">
          Choose photos
          <input type="file" accept="image/*" multiple disabled={busy} onChange={(e) => { if (e.target.files?.length) void add(e.target.files); e.target.value = ''; }} />
        </label>
        <button type="button" className="btn-ghost" disabled={busy || photos.length >= MAX_PHOTOS} onClick={pastePhoto}>
          Paste photo
        </button>
        <span className="mono">{photos.length ? `${photos.length} of ${MAX_PHOTOS} added. ` : ''}Resized to 760px. Up to {MAX_PHOTOS}.</span>
      </div>
      <div className="thumbs">
        {photos.map((p, i) => (
          <div className="thumb-wrap" key={p.id}>
            <div className="thumb">
              <svg className="thumb-clip" viewBox="0 0 24 44" aria-hidden="true">
                <path d="M8 14 V32 A4 4 0 0 0 16 32 V10 A6 6 0 0 0 4 10 V30" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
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
