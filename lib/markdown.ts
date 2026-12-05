/**
 * Tiny, dependency-free markdown → blocks converter.
 * Supported: paragraphs, **bold**, *italic* / _italic_, ## heading (H2), > quote, - / * lists, 1. lists.
 * Everything is returned as data so the email primitives (React) do the escaping.
 */
export type Inline =
  | { t: 'text'; v: string }
  | { t: 'bold'; c: Inline[] }
  | { t: 'italic'; c: Inline[] }
  | { t: 'br' };

export type Block =
  | { t: 'p'; c: Inline[] }
  | { t: 'h2'; c: Inline[] }
  | { t: 'quote'; c: Inline[][] } // one entry per quoted line-group (paragraph)
  | { t: 'ul'; items: Inline[][] }
  | { t: 'ol'; items: Inline[][] };

export function parseInline(src: string): Inline[] {
  const out: Inline[] = [];
  let i = 0;
  let buf = '';
  const flush = () => {
    if (buf) out.push({ t: 'text', v: buf });
    buf = '';
  };
  while (i < src.length) {
    const ch = src[i];
    if (ch === '\\' && i + 1 < src.length && '*_\\'.includes(src[i + 1])) {
      buf += src[i + 1];
      i += 2;
      continue;
    }
    if (src.startsWith('**', i)) {
      let end = src.indexOf('**', i + 2);
      while (end > 0 && src[end + 2] === '*') end++; // `***` closes an inner * first, then **
      if (end > i + 2) {
        flush();
        out.push({ t: 'bold', c: parseInline(src.slice(i + 2, end)) });
        i = end + 2;
        continue;
      }
    }
    if (ch === '*' || ch === '_') {
      // `_` only counts at word boundaries so snake_case stays intact
      const prev = src[i - 1];
      const boundaryOk = ch === '*' || !prev || /[\s(\[{>"'-]/.test(prev);
      if (boundaryOk) {
        let end = -1;
        for (let j = i + 1; j < src.length; j++) {
          if (src[j] === ch && src[j - 1] !== '\\' && !(ch === '*' && src[j + 1] === '*')) {
            const next = src[j + 1];
            if (ch === '*' || !next || /[\s).,;:!?\]}"'-]/.test(next)) {
              end = j;
              break;
            }
          }
        }
        if (end > i + 1 && src[i + 1] !== ' ') {
          flush();
          out.push({ t: 'italic', c: parseInline(src.slice(i + 1, end)) });
          i = end + 1;
          continue;
        }
      }
    }
    buf += ch;
    i++;
  }
  flush();
  return out;
}

/** Inline content for a block of lines: single newlines become <br>. */
function lines(ls: string[]): Inline[] {
  const out: Inline[] = [];
  ls.forEach((l, idx) => {
    if (idx > 0) out.push({ t: 'br' });
    out.push(...parseInline(l.trim()));
  });
  return out;
}

const RE_H = /^\s{0,3}#{1,3}\s+(.*)$/;
const RE_Q = /^\s{0,3}>\s?(.*)$/;
const RE_UL = /^\s{0,3}[-*•]\s+(.*)$/;
const RE_OL = /^\s{0,3}\d{1,3}[.)]\s+(.*)$/;

export function markdownToBlocks(md: string): Block[] {
  const src = md.replace(/\r\n?/g, '\n').split('\n');
  const blocks: Block[] = [];
  let para: string[] = [];
  const flushPara = () => {
    if (para.length) blocks.push({ t: 'p', c: lines(para) });
    para = [];
  };
  let i = 0;
  while (i < src.length) {
    const line = src[i];
    if (!line.trim()) {
      flushPara();
      i++;
      continue;
    }
    let m: RegExpMatchArray | null;
    if ((m = line.match(RE_H))) {
      flushPara();
      blocks.push({ t: 'h2', c: parseInline(m[1].trim()) });
      i++;
    } else if (RE_Q.test(line)) {
      flushPara();
      const groups: string[][] = [[]];
      while (i < src.length && (m = src[i].match(RE_Q))) {
        if (!m[1].trim()) groups.push([]);
        else groups[groups.length - 1].push(m[1]);
        i++;
      }
      blocks.push({ t: 'quote', c: groups.filter((g) => g.length).map(lines) });
    } else if (RE_UL.test(line) || RE_OL.test(line)) {
      flushPara();
      const ordered = RE_OL.test(line);
      const re = ordered ? RE_OL : RE_UL;
      const items: Inline[][] = [];
      while (i < src.length && (m = src[i].match(re))) {
        items.push(parseInline(m[1].trim()));
        i++;
      }
      blocks.push({ t: ordered ? 'ol' : 'ul', items });
    } else {
      para.push(line);
      i++;
    }
  }
  flushPara();
  return blocks;
}

export function inlineToText(c: Inline[]): string {
  return c.map((n) => (n.t === 'text' ? n.v : n.t === 'br' ? '\n' : inlineToText(n.c))).join('');
}

/** Plain-text rendering used for the text/plain MIME part and "copy plain text". */
export function blocksToPlain(blocks: Block[]): string {
  return blocks
    .map((b) => {
      switch (b.t) {
        case 'p':
          return inlineToText(b.c);
        case 'h2':
          return inlineToText(b.c).toUpperCase();
        case 'quote':
          return b.c.map((g) => inlineToText(g).split('\n').map((l) => '> ' + l).join('\n')).join('\n>\n');
        case 'ul':
          return b.items.map((it) => '- ' + inlineToText(it)).join('\n');
        case 'ol':
          return b.items.map((it, n) => `${n + 1}. ${inlineToText(it)}`).join('\n');
      }
    })
    .join('\n\n');
}
