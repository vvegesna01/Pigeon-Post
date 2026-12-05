/** RFC 2822 / MIME builder. Works in the browser (.eml) and on the server (Gmail API). No dependencies. */
export type CidImage = { cid: string; type: string; data: string };

const enc = new TextEncoder();

export function toBase64(str: string): string {
  const bytes = enc.encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
const wrap76 = (s: string) => (s.match(/.{1,76}/g) || ['']).join('\r\n');
const noCRLF = (s: string) => s.replace(/[\r\n]+/g, ' ').trim();

/** RFC 2047 encoded-word(s). Splits on characters so a multibyte char is never cut in half. */
export function encodeHeader(value: string): string {
  const v = noCRLF(value);
  if (/^[\x20-\x7e]*$/.test(v)) return v;
  const words: string[] = [];
  let chunk = '';
  for (const ch of v) {
    if (enc.encode(chunk + ch).length > 42) {
      words.push(chunk);
      chunk = '';
    }
    chunk += ch;
  }
  if (chunk) words.push(chunk);
  return words.map((w) => `=?UTF-8?B?${toBase64(w)}?=`).join('\r\n ');
}

/** Replaces inline data: URIs with cid: references; identical images share one part. */
export function extractCidImages(html: string): { html: string; images: CidImage[] } {
  const images: CidImage[] = [];
  const idx = new Map<string, number>();
  const out = html.replace(/src="data:(image\/[a-z0-9.+-]+);base64,([^"]+)"/gi, (_m, type: string, data: string) => {
    const key = `${type}:${data.length}:${data.slice(0, 48)}:${data.slice(-48)}`;
    let i = idx.get(key);
    if (i === undefined) {
      i = images.length;
      idx.set(key, i);
      images.push({ cid: `img${i}.${Math.random().toString(36).slice(2, 8)}@pigeonpost`, type, data });
    }
    return `src="cid:${images[i].cid}"`;
  });
  return { html: out, images };
}

const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp' };

export function buildMime(opts: { to?: string; subject: string; html: string; text: string; images: CidImage[]; unsent?: boolean }): string {
  const { to, subject, text, images } = opts;
  const full = `<!doctype html><html lang="en"><head><meta charset="utf-8"></head><body style="margin:0;padding:0;">${opts.html}</body></html>`;
  const seed = Math.random().toString(36).slice(2) + Date.now().toString(36);
  const REL = `=_rel_${seed}`;
  const ALT = `=_alt_${seed}`;
  const out: string[] = [];
  if (to) out.push('To: ' + noCRLF(to));
  out.push('Subject: ' + encodeHeader(subject));
  if (opts.unsent) out.push('X-Unsent: 1');
  out.push('MIME-Version: 1.0', `Content-Type: multipart/related; type="multipart/alternative"; boundary="${REL}"`, '');
  out.push(`--${REL}`, `Content-Type: multipart/alternative; boundary="${ALT}"`, '');
  out.push(`--${ALT}`, 'Content-Type: text/plain; charset="UTF-8"', 'Content-Transfer-Encoding: base64', '', wrap76(toBase64(text)), '');
  out.push(`--${ALT}`, 'Content-Type: text/html; charset="UTF-8"', 'Content-Transfer-Encoding: base64', '', wrap76(toBase64(full)), '');
  out.push(`--${ALT}--`, '');
  images.forEach((im, i) => {
    out.push(`--${REL}`, `Content-Type: ${im.type}; name="image${i}.${EXT[im.type] ?? 'bin'}"`, 'Content-Transfer-Encoding: base64', `Content-ID: <${im.cid}>`, `Content-Disposition: inline; filename="image${i}.${EXT[im.type] ?? 'bin'}"`, '', wrap76(im.data), '');
  });
  out.push(`--${REL}--`, '');
  return out.join('\r\n');
}

/** base64url, the encoding the Gmail API expects for `raw`. */
export function toBase64Url(mime: string): string {
  return toBase64(mime).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
