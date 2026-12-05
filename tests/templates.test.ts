import { describe, expect, it } from 'vitest';
import { THEMES } from '@/lib/themes';
import { renderLetter, byteLength, GMAIL_CLIP_BYTES } from '@/lib/render';
import { extractCidImages } from '@/lib/mime';
import { fixture } from './fixtures/entries';

describe.each(THEMES.map((t) => t.id))('template %s', (id) => {
  it('matches snapshot (cid HTML, stable)', async () => {
    const { html } = await renderLetter(fixture(id));
    // CIDs contain a random suffix; normalise before snapshotting.
    const norm = extractCidImages(html).html.replace(/cid:[^"]+/g, 'cid:X');
    expect(norm).toMatchSnapshot();
  });

  it('obeys the email rules', async () => {
    const { html } = await renderLetter(fixture(id));
    const cid = extractCidImages(html).html;
    expect(html).not.toMatch(/<style/i);
    expect(html).not.toMatch(/display:\s*(flex|grid|inline-flex)/i);
    expect(html).not.toMatch(/<!--/);
    expect(html).toMatch(/bgcolor="#/);
    expect(html).toMatch(/max-width:600px/);
    // alt text on every image
    for (const m of html.matchAll(/<img\b[^>]*>/g)) expect(m[0]).toMatch(/\balt="[^"]+"/);
    // every td has an explicit background (attribute or inline style)
    for (const m of html.matchAll(/<td\b[^>]*>/g)) expect(m[0]).toMatch(/bgcolor=|background-color:/);
    // web-safe font stacks only
    for (const m of html.replaceAll('&#x27;', "'").matchAll(/font-family:([^;"]+)/g)) expect(m[1]).toMatch(/Georgia|Courier|Arial|Helvetica|Trebuchet|Verdana|serif|sans-serif/);
    expect(byteLength(cid)).toBeLessThan(GMAIL_CLIP_BYTES);
  });

  it('escapes user text', async () => {
    const { html } = await renderLetter(fixture(id, { text: '<img src=x onerror=alert(1)> & "q"', title: '<b>t</b>' }));
    expect(html).not.toContain('<img src=x');
    expect(html).not.toContain('<b>t</b>');
  });

  it('renders an empty-ish entry without crashing', async () => {
    const { html } = await renderLetter(fixture(id, { text: '', photos: [], stamp: '', signoff: { closing: '', name: '', ps: '', image: '' }, title: '', fields: {} }));
    expect(html.length).toBeGreaterThan(500);
  });
});
