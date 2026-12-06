/** Clipboard helpers. Browser only. */
export type CopyResult = 'rich' | 'plain' | 'fail';
export type RichContent = { html: string; plain: string };

function legacyCopyText(txt: string): boolean {
  const prev = document.activeElement as HTMLElement | null;
  const ta = document.createElement('textarea');
  ta.value = txt;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;inset-block-start:0;inset-inline-start:0;opacity:0;pointer-events:none;';
  document.body.appendChild(ta);
  ta.focus({ preventScroll: true });
  ta.select();
  ta.setSelectionRange(0, txt.length);
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  } finally {
    ta.remove();
    prev?.focus?.({ preventScroll: true });
  }
  return ok;
}

export async function copyText(txt: string): Promise<boolean> {
  try {
    if (window.isSecureContext && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(txt);
      return true;
    }
  } catch {
    /* fall through to legacy selection copy */
  }
  return legacyCopyText(txt);
}

/** Selection + execCommand: synchronous fallback, positioned in-viewport so mobile WebKit allows copying. */
export function copyBySelection(html: string): boolean {
  const prev = document.activeElement as HTMLElement | null;
  const sx = window.scrollX;
  const sy = window.scrollY;
  const box = document.createElement('div');
  box.contentEditable = 'true';
  box.tabIndex = -1;
  box.setAttribute('aria-hidden', 'true');
  box.style.cssText =
    'position:fixed;inset-block-start:0;inset-inline-start:0;width:min(640px,100vw);max-height:1px;overflow:hidden;opacity:0.001;pointer-events:none;z-index:-1;background:transparent;';
  box.innerHTML = html;
  document.body.appendChild(box);
  let ok = false;
  try {
    const range = document.createRange();
    range.selectNodeContents(box);
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(range);
      ok = !!document.execCommand('copy');
      sel.removeAllRanges();
    }
  } catch {
    ok = false;
  } finally {
    box.remove();
    prev?.focus?.({ preventScroll: true });
    if (window.scrollX !== sx || window.scrollY !== sy) window.scrollTo(sx, sy);
  }
  return ok;
}

function writeBlobs(html: string, plain: string): Promise<void> {
  return navigator.clipboard.write([
    new ClipboardItem({
      'text/html': new Blob([html], { type: 'text/html' }),
      'text/plain': new Blob([plain], { type: 'text/plain' }),
    }),
  ]);
}

function isPromiseLike<T>(v: T | Promise<T>): v is Promise<T> {
  return typeof (v as Promise<T>)?.then === 'function';
}

/**
 * Copies rich HTML + plain text while preserving transient user activation on mobile Safari/Chrome.
 * Pass a synchronous RichContent value whenever available so clipboard.write runs before any await.
 */
export async function copyRichFrom(getContent: () => RichContent | Promise<RichContent>): Promise<CopyResult> {
  const maybe = getContent();
  const canWrite = window.isSecureContext && typeof window.ClipboardItem !== 'undefined' && !!navigator.clipboard?.write;

  if (!isPromiseLike(maybe)) {
    if (canWrite) {
      try {
        await writeBlobs(maybe.html, maybe.plain);
        return 'rich';
      } catch {
        /* fall through to selection copy */
      }
    }
    if (copyBySelection(maybe.html)) return 'rich';
    return (await copyText(maybe.plain)) ? 'plain' : 'fail';
  }

  if (canWrite) {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': maybe.then((c) => new Blob([c.html], { type: 'text/html' })),
          'text/plain': maybe.then((c) => new Blob([c.plain], { type: 'text/plain' })),
        }),
      ]);
      return 'rich';
    } catch {
      /* Browser may reject Promise-valued ClipboardItem; retry with resolved blobs */
    }
  }

  const resolved = await maybe;
  if (canWrite) {
    try {
      await writeBlobs(resolved.html, resolved.plain);
      return 'rich';
    } catch {
      /* fall through */
    }
  }
  if (copyBySelection(resolved.html)) return 'rich';
  return (await copyText(resolved.plain)) ? 'plain' : 'fail';
}

/** text/html + text/plain via ClipboardItem, falling back to selection copy, then plain text. */
export function copyRich(html: string, plain: string): Promise<CopyResult> {
  return copyRichFrom(() => ({ html, plain }));
}

export type ClipboardImageRead = {
  files: File[];
  status: 'ok' | 'empty' | 'unsupported' | 'denied';
};

/** Reads image files from the system clipboard (triggered from a user tap on mobile or desktop). */
export async function readClipboardImages(): Promise<ClipboardImageRead> {
  if (!window.isSecureContext || !navigator.clipboard?.read) {
    return { files: [], status: 'unsupported' };
  }
  try {
    const items = await navigator.clipboard.read();
    const files: File[] = [];
    for (const item of items) {
      const imgType = item.types.find((t) => t.startsWith('image/'));
      if (!imgType) continue;
      const blob = await item.getType(imgType);
      const ext = imgType.split('/')[1]?.replace(/[^a-z0-9]/gi, '') || 'png';
      files.push(new File([blob], `pasted-photo.${ext}`, { type: imgType }));
    }
    return { files, status: files.length ? 'ok' : 'empty' };
  } catch {
    return { files: [], status: 'denied' };
  }
}

/** Extracts image File objects from a ClipboardEvent's DataTransfer (files + items). */
export function extractClipboardImages(dt: DataTransfer | null): File[] {
  if (!dt) return [];
  const fromFiles = Array.from(dt.files).filter((f) => f.type.startsWith('image/'));
  if (fromFiles.length) return fromFiles;
  const out: File[] = [];
  for (const item of Array.from(dt.items)) {
    if (!item.type.startsWith('image/')) continue;
    const f = item.getAsFile();
    if (f) out.push(f);
  }
  return out;
}
