import type { Photo as PhotoT } from '@/lib/entry';
import type { P } from './shared';

export const INNER_MAX = 520;

export function Photo({ photo, index, theme, width = INNER_MAX, frame = true, radius }: P & { photo: PhotoT; index: number; width?: number; frame?: boolean; radius?: number }) {
  const c = theme.colors;
  const paperStyle = frame ? theme.paperStyle : undefined;
  const frameBg = paperStyle ? '#ffffff' : c.paper;
  const captionInside = !!paperStyle && !!photo.caption;
  return (
    <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0} bgcolor={c.paper} style={{ width: '100%', margin: paperStyle ? '16px 0' : '14px 0', borderCollapse: 'collapse', backgroundColor: c.paper }}>
      <tbody>
        {paperStyle === 'polaroid-tape' && (
          <tr>
            <td align="center" bgcolor={c.paper} style={{ backgroundColor: c.paper, padding: 0, lineHeight: 0, fontSize: 0 }}>
              <table role="presentation" width={78} cellPadding={0} cellSpacing={0} border={0} align="center" bgcolor="#efe7cf" style={{ width: 78, borderCollapse: 'collapse', backgroundColor: '#efe7cf', border: '1px solid #dbd0b0' }}>
                <tbody>
                  <tr>
                    <td height={10} bgcolor="#efe7cf" style={{ height: 10, lineHeight: '10px', fontSize: 0, backgroundColor: '#efe7cf' }}>&nbsp;</td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
        )}
        {paperStyle === 'polaroid-clip' && (
          <tr>
            <td align="center" bgcolor={c.paper} style={{ backgroundColor: c.paper, padding: 0, lineHeight: 0, fontSize: 0 }}>
              <table role="presentation" width={26} cellPadding={0} cellSpacing={0} border={0} align="center" bgcolor={c.paper} style={{ width: 26, borderCollapse: 'separate', backgroundColor: c.paper, borderTop: `2px solid ${c.accent}`, borderLeft: `2px solid ${c.accent}`, borderRight: `2px solid ${c.accent}`, borderRadius: '12px 12px 0 0' }}>
                <tbody>
                  <tr>
                    <td height={9} bgcolor={c.paper} style={{ height: 9, lineHeight: '9px', fontSize: 0, backgroundColor: c.paper, borderRadius: '10px 10px 0 0' }}>&nbsp;</td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
        )}
        <tr>
          <td bgcolor={frameBg} style={{ backgroundColor: frameBg, color: c.ink, ...(frame ? cssFrame(theme.photoFrame) : {}), lineHeight: 0, fontSize: 0 }}>
            <img src={photo.src} alt={photo.caption || `Photo ${index + 1}`} width={width} style={{ display: 'block', width: '100%', maxWidth: width, height: 'auto', border: 0, borderRadius: radius }} />
            {captionInside && (
              <div style={{ color: c.muted, fontFamily: theme.fonts.ui, fontSize: 12, lineHeight: 1.5, fontStyle: 'italic', padding: '10px 4px 0', textAlign: 'center' }}>
                {photo.caption}
              </div>
            )}
          </td>
        </tr>
        {photo.caption && !captionInside && (
          <tr>
            <td bgcolor={c.paper} style={{ backgroundColor: c.paper, color: c.muted, fontFamily: theme.fonts.ui, fontSize: 12, lineHeight: 1.5, fontStyle: 'italic', padding: '6px 2px 0', textAlign: 'center' }}>
              {photo.caption}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

/** Parse "a:b;c:d" token strings into a React style object. */
export function cssFrame(s: string): Record<string, string> {
  const o: Record<string, string> = {};
  s.split(';').forEach((d) => {
    const i = d.indexOf(':');
    if (i < 0) return;
    const k = d.slice(0, i).trim().replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
    o[k] = d.slice(i + 1).trim();
  });
  return o;
}
