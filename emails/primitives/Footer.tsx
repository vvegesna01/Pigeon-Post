import { Rule, type P } from './shared';

export function Footer({ theme }: P) {
  const o = theme.ornaments;
  const c = theme.colors;
  if (!o?.footer) return null;
  if (o.footerStyle === 'receipt')
    return (
      <>
        <Rule theme={theme} />
        <div style={{ textAlign: 'center', color: c.muted, fontSize: 12, letterSpacing: '.1em', fontFamily: theme.fonts.body }}>{o.footer}</div>
      </>
    );
  return <div style={{ textAlign: 'center', marginTop: 16, color: c.muted, fontFamily: theme.fonts.body, fontSize: theme.size }}>{o.footer}</div>;
}
