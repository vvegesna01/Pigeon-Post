import type { Entry } from '@/lib/entry';
import { Inlines, type P } from './shared';
import { parseInline } from '@/lib/markdown';

export function resolveSignoff(entry: Entry, theme: P['theme']) {
  const so = entry.signoff;
  return {
    closing: so.closing.trim() || theme.ornaments?.defaultClosing || '',
    name: so.name.trim() || theme.ornaments?.defaultName || '',
    ps: so.ps.trim(),
    image: so.image,
  };
}

export function SignOff({ entry, theme }: P & { entry: Entry }) {
  const { closing, name, ps, image } = resolveSignoff(entry, theme);
  const c = theme.colors;
  const img = image ? (
    <img src={image} alt="Sign-off mark" width={theme.sigWidth} style={{ display: 'inline-block', width: theme.sigWidth, height: 'auto', border: 0 }} />
  ) : null;
  const letter = theme.header === 'letter';
  const txt = { color: c.ink, fontFamily: theme.fonts.body, fontSize: theme.size, lineHeight: theme.lineHeight } as const;
  if (!closing && !name && !ps && !img) return null;

  return (
    <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0} bgcolor={c.paper} style={{ width: '100%', margin: '20px 0 0', borderCollapse: 'collapse', backgroundColor: c.paper }}>
      <tbody>
        {closing && (
          <tr><td bgcolor={c.paper} align={letter ? 'left' : theme.sigAlign} style={{ backgroundColor: c.paper, ...txt, fontStyle: letter ? 'italic' : 'normal', textAlign: letter ? 'left' : theme.sigAlign }}>{closing}</td></tr>
        )}
        {letter && (img || name) ? (
          <tr>
            <td bgcolor={c.paper} style={{ backgroundColor: c.paper, padding: '6px 0 0' }}>
              <table role="presentation" cellPadding={0} cellSpacing={0} border={0} bgcolor={c.paper} style={{ borderCollapse: 'collapse', backgroundColor: c.paper }}>
                <tbody><tr>
                  {img && <td valign="middle" bgcolor={c.paper} style={{ backgroundColor: c.paper, paddingRight: 10, verticalAlign: 'middle' }}>{img}</td>}
                  {name && <td valign="middle" bgcolor={c.paper} style={{ backgroundColor: c.paper, ...txt, fontStyle: 'italic', verticalAlign: 'middle' }}>— {name}</td>}
                </tr></tbody>
              </table>
            </td>
          </tr>
        ) : (
          <>
            {img && <tr><td bgcolor={c.paper} align={theme.sigAlign} style={{ backgroundColor: c.paper, textAlign: theme.sigAlign, padding: '8px 0 0' }}>{img}</td></tr>}
            {name && <tr><td bgcolor={c.paper} align={theme.sigAlign} style={{ backgroundColor: c.paper, ...txt, textAlign: theme.sigAlign, fontWeight: 'bold' }}>{name}</td></tr>}
          </>
        )}
        {ps && (
          <tr><td bgcolor={c.paper} style={{ backgroundColor: c.paper, ...txt, padding: '14px 0 0', fontSize: Math.max(12, theme.size - 1) }}>
            <strong style={{ color: c.accent }}>P.S.</strong>{' '}<Inlines nodes={parseInline(ps)} />
          </td></tr>
        )}
      </tbody>
    </table>
  );
}
