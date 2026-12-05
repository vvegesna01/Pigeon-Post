import type { CSSProperties, ReactNode } from 'react';
import type { Theme } from '@/lib/themes';
import type { Inline } from '@/lib/markdown';

export type P = { theme: Theme };

/** A table cell that always carries explicit bg + text colours (attribute AND inline style). */
export function Cell({
  theme, bg, color, style, children, ...rest
}: { theme: Theme; bg?: string; color?: string; style?: CSSProperties; children?: ReactNode } & Omit<React.TdHTMLAttributes<HTMLTableCellElement>, 'style' | 'bgcolor'>) {
  const b = bg ?? theme.colors.paper;
  const c = color ?? theme.colors.ink;
  return (
    <td bgcolor={b} {...rest} style={{ backgroundColor: b, color: c, fontFamily: theme.fonts.body, ...style }}>
      {children}
    </td>
  );
}

/** Presentation table, one row, one cell. Used as the stackable building block. */
export function Box({
  theme, bg, color, width = '100%', maxWidth, tdStyle, tableStyle, align, children,
}: { theme: Theme; bg?: string; color?: string; width?: string | number; maxWidth?: number; tdStyle?: CSSProperties; tableStyle?: CSSProperties; align?: 'left' | 'center' | 'right'; children: ReactNode }) {
  const b = bg ?? theme.colors.paper;
  return (
    <table role="presentation" width={width} cellPadding={0} cellSpacing={0} border={0} align={align} bgcolor={b}
      style={{ width: typeof width === 'number' ? width : '100%', maxWidth, borderCollapse: 'collapse', backgroundColor: b, ...tableStyle }}>
      <tbody>
        <tr>
          <Cell theme={theme} bg={b} color={color} style={tdStyle}>{children}</Cell>
        </tr>
      </tbody>
    </table>
  );
}

export function Spacer({ theme, h, bg }: { theme: Theme; h: number; bg?: string }) {
  const b = bg ?? theme.colors.paper;
  return (
    <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0} bgcolor={b} style={{ width: '100%' }}>
      <tbody><tr><td height={h} bgcolor={b} style={{ height: h, lineHeight: `${h}px`, fontSize: 0, backgroundColor: b }}>&nbsp;</td></tr></tbody>
    </table>
  );
}

export function Rule({ theme, margin = 16 }: P & { margin?: number }) {
  const c = theme.colors;
  return (
    <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0} bgcolor={c.paper} style={{ width: '100%', margin: `${margin}px 0` }}>
      <tbody><tr><td height={1} bgcolor={c.paper} style={{ height: 1, lineHeight: '1px', fontSize: 0, borderTop: `1px ${theme.dash} ${c.line}`, backgroundColor: c.paper }}>&nbsp;</td></tr></tbody>
    </table>
  );
}

export function Pill({ theme, children }: P & { children: ReactNode }) {
  const c = theme.colors;
  return (
    <span style={{ display: 'inline-block', padding: '2px 10px', margin: '0 6px 4px 0', borderRadius: 999, backgroundColor: c.soft, color: c.pillInk, border: theme.pillBorder, fontFamily: theme.fonts.ui, fontSize: 12, lineHeight: 1.5 }}>
      {children}
    </span>
  );
}

export function Badge({ theme, children }: P & { children: ReactNode }) {
  const c = theme.colors;
  return (
    <span style={{ display: 'inline-block', padding: '2px 10px', margin: '0 6px 4px 0', borderRadius: 999, border: `1px solid ${c.line}`, color: c.pillInk, fontFamily: theme.fonts.ui, fontSize: 12, lineHeight: 1.5 }}>
      {children}
    </span>
  );
}

export function Stars({ value, theme, size = 18 }: P & { value: string; size?: number }) {
  const n = parseFloat(value);
  if (!(n > 0)) return null;
  const full = Math.floor(n), half = n - full >= 0.5, rest = 5 - full - (half ? 1 : 0);
  return (
    <div style={{ fontSize: size, margin: '4px 0', color: theme.colors.accent }}>
      <span style={{ color: theme.colors.accent, letterSpacing: 2 }}>{'★'.repeat(full)}{half ? '½' : ''}</span>
      {rest > 0 && <span style={{ color: theme.colors.star ?? theme.colors.line, letterSpacing: 2 }}>{'★'.repeat(rest)}</span>}
    </div>
  );
}

export function Inlines({ nodes }: { nodes: Inline[] }) {
  return (
    <>
      {nodes.map((n, i) =>
        n.t === 'text' ? n.v
        : n.t === 'br' ? <br key={i} />
        : n.t === 'bold' ? <strong key={i} style={{ fontWeight: 'bold' }}><Inlines nodes={n.c} /></strong>
        : <em key={i} style={{ fontStyle: 'italic' }}><Inlines nodes={n.c} /></em>,
      )}
    </>
  );
}
