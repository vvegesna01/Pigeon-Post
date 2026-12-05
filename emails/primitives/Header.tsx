import type { ReactNode } from 'react';
import type { Entry } from '@/lib/entry';
import { entryTitle, fieldValues } from '@/lib/entry';
import { dateText } from '@/lib/plain';
import { PIN } from '@/lib/utils';
import { Badge, Pill, Rule, Spacer, Stars, type P } from './shared';

type HP = P & { entry: Entry };

export const stampWidth = (e: Entry) => (e.stampLand ? 96 : 76);

/** Two-column row: content left, stamp right (if any). */
export function WithStamp({ entry, theme, children }: HP & { children: ReactNode }) {
  const c = theme.colors;
  return (
    <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0} bgcolor={c.paper} style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: c.paper }}>
      <tbody>
        <tr>
          <td valign="top" bgcolor={c.paper} style={{ verticalAlign: 'top', backgroundColor: c.paper, color: c.ink }}>{children}</td>
          {entry.stamp && (
            <td align="right" valign="top" width={stampWidth(entry) + 14} bgcolor={c.paper} style={{ width: stampWidth(entry) + 14, paddingLeft: 14, verticalAlign: 'top', backgroundColor: c.paper }}>
              <img src={entry.stamp} alt="Postage stamp" width={stampWidth(entry)} style={{ display: 'block', width: stampWidth(entry), height: 'auto', border: 0 }} />
            </td>
          )}
        </tr>
      </tbody>
    </table>
  );
}

export function Title({ children, theme, center }: P & { children: ReactNode; center?: boolean }) {
  return (
    <div style={{ fontFamily: theme.fonts.head, fontSize: theme.upperHeading ? 18 : 22, lineHeight: 1.3, color: theme.colors.heading ?? theme.colors.ink, margin: '0 0 6px', textAlign: center ? 'center' : undefined, ...(theme.upperHeading ? { textTransform: 'uppercase', letterSpacing: '.06em' } : {}) }}>
      {children}
    </div>
  );
}

export function DateLine({ entry, theme, center, italic }: HP & { center?: boolean; italic?: boolean }) {
  return (
    <div style={{ fontFamily: theme.fonts.ui, fontSize: 13, color: theme.colors.muted, margin: '0 0 8px', textAlign: center ? 'center' : undefined, fontStyle: italic ? 'italic' : undefined }}>
      {dateText(entry)}
    </div>
  );
}

/** Mood + weather + tags as pills. */
export function Chips({ entry, theme, center, withMeta = true }: HP & { center?: boolean; withMeta?: boolean }) {
  const meta = withMeta ? [entry.weather, entry.mood].filter(Boolean) : [];
  if (!meta.length && !entry.tags.length) return null;
  return (
    <div style={{ textAlign: center ? 'center' : undefined, color: theme.colors.ink }}>
      {meta.map((m) => <Badge key={m} theme={theme}>{m}</Badge>)}
      {entry.tags.map((t) => <Pill key={t} theme={theme}>#{t}</Pill>)}
    </div>
  );
}

export function Kicker({ theme }: P) {
  if (!theme.kicker) return null;
  return <div style={{ fontFamily: theme.fonts.ui, fontSize: 11, letterSpacing: '.2em', color: theme.colors.accent, fontWeight: 'bold', margin: '0 0 10px' }}>{theme.kicker}</div>;
}

export function Header({ entry, theme }: HP) {
  const c = theme.colors;
  const title = entryTitle(entry);
  const fv = fieldValues(entry);

  switch (theme.header) {
    case 'plain':
      return (
        <>
          <Kicker theme={theme} />
          <WithStamp entry={entry} theme={theme}>
            {title && <Title theme={theme}>{title}</Title>}
            <DateLine entry={entry} theme={theme} />
            <Chips entry={entry} theme={theme} />
          </WithStamp>
          <Rule theme={theme} />
        </>
      );
    case 'letter':
      return (
        <WithStamp entry={entry} theme={theme}>
          {title && <Title theme={theme}>{title}</Title>}
          <DateLine entry={entry} theme={theme} italic />
          <Chips entry={entry} theme={theme} />
        </WithStamp>
      );
    case 'boxed': {
      const cell = { verticalAlign: 'middle', border: `1px solid ${c.ink}`, padding: '8px 10px', fontFamily: theme.fonts.ui, fontSize: 13, backgroundColor: c.paper, color: c.ink } as const;
      const meta = [entry.weather, entry.mood].filter(Boolean);
      return (
        <>
          <Kicker theme={theme} />
          {(title || entry.stamp) && <WithStamp entry={entry} theme={theme}>{title ? <Title theme={theme}>{title}</Title> : null}</WithStamp>}
          <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0} bgcolor={c.paper} style={{ width: '100%', borderCollapse: 'collapse', marginTop: 8, backgroundColor: c.paper }}>
            <tbody>
              <tr>
                <td valign="middle" bgcolor={c.paper} style={cell}>{dateText(entry)}</td>
                {(entry.tags.length > 0 || meta.length > 0) && (
                  <td valign="middle" bgcolor={c.paper} style={cell}>
                    {meta.map((m) => <Badge key={m} theme={theme}>{m}</Badge>)}
                    {entry.tags.map((t) => <Pill key={t} theme={theme}>#{t}</Pill>)}
                  </td>
                )}
              </tr>
            </tbody>
          </table>
          <Spacer theme={theme} h={16} />
        </>
      );
    }
    case 'centered': {
      // Food Diary: place sticker + star rating, centred.
      const sticker = fv.place ? (
        <div style={{ margin: '2px 0 10px' }}>
          <span style={{ display: 'inline-block', backgroundColor: '#ffffff', color: '#262626', fontFamily: 'Arial,Helvetica,sans-serif', fontWeight: 'bold', fontSize: 15, letterSpacing: '.03em', textTransform: 'uppercase', padding: '7px 16px 7px 12px', borderRadius: 999, border: '1px solid #ececec' }}>
            {PIN} {fv.place}
          </span>
        </div>
      ) : null;
      return (
        <>
          <WithStamp entry={entry} theme={theme}>
            <div style={{ textAlign: 'center', color: c.ink }}>
              {title && title !== fv.place && <Title theme={theme} center>{title}</Title>}
              {sticker}
              {fv.frate && <Stars value={fv.frate} theme={theme} />}
              <DateLine entry={entry} theme={theme} center />
              <Chips entry={entry} theme={theme} center />
            </div>
          </WithStamp>
          <Rule theme={theme} />
        </>
      );
    }
    case 'film': {
      const bs: ReactNode[] = [];
      if (fv.watched === 'Rewatch') bs.push(<Badge key="r" theme={theme}>↻ Rewatch</Badge>);
      if (fv.theater) bs.push(<Badge key="t" theme={theme}>🍿 Watched in theaters</Badge>);
      if (fv.with) bs.push(<Badge key="w" theme={theme}>With {fv.with}</Badge>);
      return (
        <>
          <WithStamp entry={entry} theme={theme}>
            <div style={{ fontFamily: theme.fonts.head, fontSize: 26, lineHeight: 1.25, color: c.heading, margin: '0 0 4px' }}>
              {fv.film || title || 'Untitled film'}
              {fv.year && <span style={{ fontSize: 16, color: c.muted }}> {fv.year}</span>}
            </div>
            {fv.lrate && <Stars value={fv.lrate} theme={theme} size={20} />}
            <DateLine entry={entry} theme={theme} />
            {bs.length > 0 && <div>{bs}</div>}
            <Chips entry={entry} theme={theme} />
            {fv.film && title && title !== fv.film && <div style={{ color: c.heading, marginTop: 6, fontFamily: theme.fonts.head, fontSize: 17 }}>{title}</div>}
          </WithStamp>
          <Rule theme={theme} />
        </>
      );
    }
    case 'receipt':
      return (
        <>
          <WithStamp entry={entry} theme={theme}>
            <div style={{ fontSize: 18, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '.06em', margin: '0 0 2px', color: c.ink }}>{fv.store || title || 'Bookshop'}</div>
            {title && fv.store && title !== fv.store && <div style={{ color: c.muted }}>{title}</div>}
            <DateLine entry={entry} theme={theme} />
            <Chips entry={entry} theme={theme} />
          </WithStamp>
          <Rule theme={theme} />
        </>
      );
    case 'banner':
      return null; // handled by the 'menu' layout
  }
}
