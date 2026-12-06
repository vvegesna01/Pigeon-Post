/** Client-side image helpers. Browser only. */
import type { Photo } from './entry';

export const MAX_PHOTO_PX = 760;
export const MAX_PHOTOS = 8;
const PHOTO_BUDGET = 120_000; // data-URL characters per photo, keeps the whole letter small

export function loadImage(file: Blob | string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const isBlob = typeof file !== 'string';
    const url = isBlob ? URL.createObjectURL(file) : file;
    const img = new Image();
    img.onload = () => {
      if (isBlob) URL.revokeObjectURL(url);
      res(img);
    };
    img.onerror = () => {
      if (isBlob) URL.revokeObjectURL(url);
      rej(new Error('Could not read image'));
    };
    img.src = url;
  });
}

/** Resize to at most 760px on the long edge and encode as JPEG, lowering quality until it fits the budget. */
export function compressPhoto(img: HTMLImageElement): string {
  const w0 = img.naturalWidth,
    h0 = img.naturalHeight;
  let out = '';
  for (const [max, q] of [[MAX_PHOTO_PX, 0.78], [MAX_PHOTO_PX, 0.66], [640, 0.6], [520, 0.55]] as const) {
    const s = Math.min(1, max / Math.max(w0, h0));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w0 * s));
    c.height = Math.max(1, Math.round(h0 * s));
    const x = c.getContext('2d')!;
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(img, 0, 0, c.width, c.height);
    out = c.toDataURL('image/jpeg', q);
    if (out.length < PHOTO_BUDGET) break;
  }
  return out;
}

/** Icons keep transparency, so they stay PNG at a small size. */
export function toIcon(img: HTMLImageElement, max = 160): string {
  const w0 = img.naturalWidth || max,
    h0 = img.naturalHeight || max;
  const s = Math.min(1, max / Math.max(w0, h0));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w0 * s));
  c.height = Math.max(1, Math.round(h0 * s));
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/png');
}

export function toCanvas(img: CanvasImageSource & { width: number; height: number }, max: number): HTMLCanvasElement {
  const el = img as HTMLImageElement;
  const w = el.naturalWidth || img.width,
    h = el.naturalHeight || img.height;
  const s = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * s));
  c.height = Math.max(1, Math.round(h * s));
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

/** Loads, resizes, and appends image blobs up to MAX_PHOTOS, returning the updated list and user message. */
export async function ingestPhotos(files: Iterable<Blob>, current: Photo[], max = MAX_PHOTOS): Promise<{ photos: Photo[]; message: string }> {
  let list = Array.from(files);
  const room = max - current.length;
  if (room <= 0) return { photos: current, message: `You can add up to ${max} photos.` };
  let note = '';
  if (list.length > room) {
    list = list.slice(0, room);
    note = ` Only the first ${room} fit. The limit is ${max}.`;
  }
  const next = [...current];
  let failed = 0;
  for (const f of list) {
    try {
      const img = await loadImage(f);
      next.push({ id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), src: compressPhoto(img), caption: '' });
    } catch {
      failed++;
    }
  }
  const added = next.length - current.length;
  const message =
    (added ? `${added} ${added === 1 ? 'photo' : 'photos'} added and resized.` : '') +
    (failed ? ` ${failed} could not be read. Try JPEG or PNG.` : '') +
    note;
  return { photos: next, message: message.trim() };
}
