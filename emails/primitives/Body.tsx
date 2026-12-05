import { markdownToBlocks, type Block } from '@/lib/markdown';
import { bookLines } from '@/lib/plain';
import { pad2 } from '@/lib/utils';
import { Inlines, Rule, type P } from './shared';

function BlockView({ b, theme }: P & { b: Block }) {
  const c = theme.colors;
  const base = { margin: '0 0 12px', color: c.ink, fontFamily: theme.fonts.body, fontSize: theme.size, lineHeight: theme.lineHeight } as const;
  switch (b.t) {
    case 'p':
      return <p style={base}><Inlines nodes={b.c} /></p>;
    case 'h2':
      return (
        <h2 style={{ ...base, margin: '18px 0 8px', fontFamily: theme.fonts.head, fontSize: theme.upperHeading ? 17 : 21, lineHeight: 1.3, fontWeight: 'bold', color: c.heading ?? c.ink, ...(theme.upperHeading ? { textTransform: 'uppercase', letterSpacing: '.06em' } : {}) }}>
          <Inlines nodes={b.c} />
        </h2>
      );
    case 'quote':
      return (
        <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0} bgcolor={c.paper} style={{ width: '100%', margin: '4px 0 14px', borderCollapse: 'collapse', backgroundColor: c.paper }}>
          <tbody>
            <tr>
              <td width={3} bgcolor={theme.ornaments?.quoteBar ?? c.accent} style={{ width: 3, backgroundColor: theme.ornaments?.quoteBar ?? c.accent, fontSize: 0, lineHeight: 0 }}>&nbsp;</td>
              <td bgcolor={c.paper} style={{ backgroundColor: c.paper, color: c.muted, padding: '2px 0 2px 14px', fontFamily: theme.fonts.body, fontSize: theme.size, lineHeight: theme.lineHeight, fontStyle: 'italic' }}>
                {b.c.map((g, i) => <p key={i} style={{ margin: i === b.c.length - 1 ? 0 : '0 0 8px', color: c.muted }}><Inlines nodes={g} /></p>)}
              </td>
            </tr>
          </tbody>
        </table>
      );
    case 'ul':
    case 'ol': {
      const Tag = b.t;
      return (
        <Tag style={{ margin: '0 0 12px', padding: '0 0 0 24px', color: c.ink, fontFamily: theme.fonts.body, fontSize: theme.size, lineHeight: theme.lineHeight }}>
          {b.items.map((it, i) => <li key={i} style={{ margin: '0 0 4px', color: c.ink }}><Inlines nodes={it} /></li>)}
        </Tag>
      );
    }
  }
}

export function Body({ text, theme }: P & { text: string }) {
  if (!text.trim()) return null;
  return <>{markdownToBlocks(text.trim()).map((b, i) => <BlockView key={i} b={b} theme={theme} />)}</>;
}

/** Bookstore Haul: one book per line, then an item count. */
export function ReceiptItems({ books, hasText, theme }: P & { books: string; hasText: boolean }) {
  const items = bookLines(books);
  const c = theme.colors;
  if (!items.length) return null;
  return (
    <>
      {items.map((b, i) => (
        <div key={i} style={{ margin: '2px 0', color: c.ink }}>
          <span style={{ color: c.muted }}>{pad2(i + 1)}</span>&nbsp;&nbsp;{b}
        </div>
      ))}
      <Rule theme={theme} />
      <div style={{ fontWeight: 'bold', color: c.ink }}>ITEMS: {items.length}</div>
      {hasText && <Rule theme={theme} />}
    </>
  );
}
