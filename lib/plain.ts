import type { Entry } from './entry';
import { entryTitle, fieldValues } from './entry';
import { blocksToPlain, markdownToBlocks } from './markdown';
import { getTheme } from './themes';
import { PIN, formatDate, pad2 } from './utils';

export const bookLines = (txt: string) => String(txt || '').split(/\n/).map((s) => s.trim()).filter(Boolean);

export function starsPlain(v: string): string {
  const n = parseFloat(v);
  if (!(n > 0)) return '';
  const full = Math.floor(n);
  return '★'.repeat(full) + (n - full >= 0.5 ? '½' : '') + ` (${n}/5)`;
}

/** "16 Oct, 2026. | 📍 Location" — the same header line in every template. */
export function dateText(e: Entry): string {
  return formatDate(e.date) + '.' + (e.loc.trim() ? ` | ${PIN} ${e.loc.trim()}` : '');
}

/** The text/plain MIME part, "copy plain text", and the clipboard text/plain fallback. */
export function plainText(e: Entry): string {
  const t = getTheme(e.tpl);
  const fv = fieldValues(e);
  const o: string[] = [];
  const title = entryTitle(e);
  if (title) o.push(title);
  o.push(dateText(e));
  const meta = [e.mood, e.weather].filter(Boolean).join('  ');
  if (meta) o.push(meta);
  if (e.tags.length) o.push(e.tags.map((x) => '#' + x).join(' '));
  t.fields.forEach((f) => {
    const val = fv[f.id];
    if (!val) return;
    if (f.type === 'check') o.push(f.label);
    else if (f.type === 'area') {
      o.push('', f.label + ':');
      bookLines(val).forEach((b, i) => o.push(pad2(i + 1) + '  ' + b));
    } else if (f.stars) o.push(f.label + ': ' + starsPlain(val));
    else o.push(f.label + ': ' + val);
  });
  o.push('');
  if (e.text.trim()) o.push(blocksToPlain(markdownToBlocks(e.text.trim())));
  e.photos.forEach((p, i) => p.caption && o.push('', `[Photo ${i + 1}: ${p.caption}]`));
  const so = e.signoff;
  const closing = so.closing.trim() || t.ornaments?.defaultClosing || '';
  const name = so.name.trim() || t.ornaments?.defaultName || '';
  if (closing || name) o.push('', [closing, name && (t.header === 'letter' ? '— ' + name : name)].filter(Boolean).join('\n'));
  if (so.ps.trim()) o.push('', 'P.S. ' + so.ps.trim());
  return o.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}
