import type { Photo as PhotoT } from '@/lib/entry';
import type { P } from './shared';

export const INNER_MAX = 520;

export function Photo({ photo, index, theme, width = INNER_MAX, frame = true, radius }: P & { photo: PhotoT; index: number; width?: number; frame?: boolean; radius?: number }) {
  const c = theme.colors;
  return (
    <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0} bgcolor={c.paper} style={{ width: '100%', margin: '14px 0', borderCollapse: 'collapse', backgroundColor: c.paper }}>
      <tbody>
        <tr>
          <td bgcolor={c.paper} style={{ backgroundColor: c.paper, color: c.ink, ...(frame ? cssFrame(theme.photoFrame) : {}), lineHeight: 0, fontSize: 0 }}>
            <img src={photo.src} alt={photo.caption || `Photo ${index + 1}`} width={width} style={{ display: 'block', width: '100%', maxWidth: width, height: 'auto', border: 0, borderRadius: radius }} />
          </td>
        </tr>
        {photo.caption && (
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
