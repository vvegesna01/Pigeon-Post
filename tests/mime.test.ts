import { describe, expect, it } from 'vitest';
import { buildMime, encodeHeader, extractCidImages, toBase64Url } from '@/lib/mime';

describe('mime', () => {
  it('swaps data URIs for CIDs and dedupes', () => {
    const d = 'data:image/png;base64,AAAA';
    const { html, images } = extractCidImages(`<img src="${d}"><img src="${d}"><img src="data:image/jpeg;base64,BBBB">`);
    expect(images).toHaveLength(2);
    expect(html).not.toContain('data:');
    expect(html.match(/cid:/g)).toHaveLength(3);
  });
  it('builds multipart/related with alternative + inline images', () => {
    const { html, images } = extractCidImages('<img src="data:image/png;base64,AAAA" alt="x">');
    const m = buildMime({ to: 'a@b.co', subject: 'Héllo ✿', html, text: 'plain', images });
    expect(m).toMatch(/^To: a@b\.co\r\n/);
    expect(m).toContain('multipart/related');
    expect(m).toContain('multipart/alternative');
    expect(m).toContain('text/plain');
    expect(m).toContain('text/html');
    expect(m).toContain(`Content-ID: <${images[0].cid}>`);
    expect(m).toMatch(/Subject: =\?UTF-8\?B\?/);
  });
  it('blocks header injection', () => {
    const m = buildMime({ to: 'a@b.co\r\nBcc: evil@x.com', subject: 'hi\r\nBcc: evil@x.com', html: '', text: '', images: [] });
    expect(m.split('\r\n').some((l) => l.startsWith('Bcc:'))).toBe(false);
  });
  it('encodes long non-ascii subjects in valid words', () => {
    const w = encodeHeader('✿'.repeat(60));
    w.split('\r\n ').forEach((x) => expect(x.length).toBeLessThanOrEqual(75));
  });
  it('base64url has no padding or +/', () => {
    expect(toBase64Url('???>>>~~~')).not.toMatch(/[+/=]/);
  });
});
