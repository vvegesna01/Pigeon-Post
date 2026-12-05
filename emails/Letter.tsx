import { Body as EmailBody, Head, Html, Img, Preview } from '@react-email/components';
import type { Entry } from '@/lib/entry';
import { entryTitle, fieldValues } from '@/lib/entry';
import { dateText } from '@/lib/plain';
import { getTheme, type Theme } from '@/lib/themes';
import { Body, ReceiptItems } from './primitives/Body';
import { Footer } from './primitives/Footer';
import { Chips, Header, Title } from './primitives/Header';
import { Photo, INNER_MAX } from './primitives/Photo';
import { SignOff } from './primitives/SignOff';
import { Box } from './primitives/shared';

export const EMAIL_WIDTH = 600;

export type LetterProps = { entry: Entry; theme?: Theme };

/** The single source of truth for what a letter looks like. Preview, clipboard and Gmail all render this. */
export function Letter({ entry, theme: themeProp }: LetterProps) {
  const theme = themeProp ?? getTheme(entry.tpl);
  const c = theme.colors;
  const menu = theme.layout === 'menu';
  const fv = fieldValues(entry);
  const hasText = !!entry.text.trim();
  const preview = (entryTitle(entry) || dateText(entry)).slice(0, 90);
  const filmCover = theme.header === 'film' && entry.photos[0];
  const rest = entry.photos.slice(filmCover || (menu && entry.photos[0]) ? 1 : 0);
  const innerW = Math.min(INNER_MAX, EMAIL_WIDTH - theme.pad * 2);

  return (
    <Html lang="en">
      <Head>
        <meta name="color-scheme" content="light" />
        <meta name="supported-color-schemes" content="light" />
        <title>{entryTitle(entry) || 'Journal entry'}</title>
      </Head>
      <Preview>{preview}</Preview>
      <EmailBody style={{ margin: 0, padding: 0, backgroundColor: c.outer }}>
        <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0} bgcolor={c.outer} style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: c.outer }}>
          <tbody>
            <tr>
              <td align="center" bgcolor={c.outer} style={{ padding: '18px 12px', backgroundColor: c.outer, color: c.ink }}>
                <table role="presentation" width={EMAIL_WIDTH} cellPadding={0} cellSpacing={0} border={0} align="center" bgcolor={c.paper}
                  style={{ width: '100%', maxWidth: EMAIL_WIDTH, borderCollapse: 'separate', borderSpacing: 0, backgroundColor: c.paper, border: theme.border, borderRadius: theme.radius }}>
                  <tbody>
                    <tr>
                      <td bgcolor={c.paper} style={{ padding: menu ? 0 : theme.pad, backgroundColor: c.paper, color: c.ink, fontFamily: theme.fonts.body, fontSize: theme.size, lineHeight: theme.lineHeight, borderRadius: theme.radius }}>
                        {menu ? (
                          <>
                            <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0} bgcolor={c.accent} style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: c.accent }}>
                              <tbody><tr><td bgcolor={c.accent} style={{ backgroundColor: c.accent, color: c.onAccent, padding: '12px 18px', fontFamily: theme.fonts.head, fontSize: 17, letterSpacing: '.02em' }}>{dateText(entry)}</td></tr></tbody>
                            </table>
                            {entry.photos[0] && <Img src={entry.photos[0].src} alt={entry.photos[0].caption || 'Photo 1'} width={EMAIL_WIDTH - 2} style={{ display: 'block', width: '100%', height: 'auto', border: 0 }} />}
                            <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0} bgcolor={c.paper} style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: c.paper }}>
                              <tbody>
                                <tr>
                                  <td valign="top" width="60%" bgcolor={c.paper} style={{ width: '60%', verticalAlign: 'top', padding: 16, borderRight: `1px solid ${c.line}`, backgroundColor: c.paper, color: c.ink }}>
                                    {entryTitle(entry) && <Title theme={theme}>{entryTitle(entry)}</Title>}
                                    <Chips entry={entry} theme={theme} />
                                    <Body text={entry.text} theme={theme} />
                                  </td>
                                  <td valign="top" bgcolor={c.paper} style={{ verticalAlign: 'top', padding: '12px 14px 16px', fontFamily: theme.fonts.ui, fontSize: 12, backgroundColor: c.paper, color: c.ink }}>
                                    {entry.stamp && (
                                      <div style={{ textAlign: 'right', marginBottom: 10 }}>
                                        <img src={entry.stamp} alt="Postage stamp" width={entry.stampLand ? 96 : 76} style={{ width: entry.stampLand ? 96 : 76, height: 'auto', border: 0 }} />
                                      </div>
                                    )}
                                    {[`To: ${entry.to.trim() || 'myself'}`, entry.tags.map((t) => '#' + t).join(' '), ''].map((line, i) => (
                                      <div key={i} style={{ borderBottom: `1px solid ${c.line}`, padding: '5px 0', minHeight: 18, color: c.ink }}>{line || ' '}</div>
                                    ))}
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                            <Box theme={theme} tdStyle={{ padding: '0 16px' }}>
                              {rest.map((p, i) => <Photo key={p.id} photo={p} index={i + 1} theme={theme} width={EMAIL_WIDTH - 34} frame={false} />)}
                              <SignOff entry={entry} theme={theme} />
                              <div style={{ height: 14, lineHeight: '14px', fontSize: 0 }}>&nbsp;</div>
                            </Box>
                          </>
                        ) : (
                          <>
                            {filmCover && <Img src={entry.photos[0].src} alt={entry.photos[0].caption || 'Poster or still'} width={innerW} style={{ display: 'block', width: '100%', height: 'auto', border: 0, borderRadius: 4, margin: '0 0 16px' }} />}
                            <Header entry={entry} theme={theme} />
                            {theme.ornaments?.salutation && <div style={{ margin: '20px 0 10px', fontStyle: 'italic', color: c.ink }}>{theme.ornaments.salutation}</div>}
                            {theme.header === 'receipt' && <ReceiptItems books={fv.books} hasText={hasText} theme={theme} />}
                            <Body text={entry.text} theme={theme} />
                            {rest.map((p, i) => <Photo key={p.id} photo={p} index={i + (filmCover ? 1 : 0)} theme={theme} width={innerW} />)}
                            <SignOff entry={entry} theme={theme} />
                            <Footer theme={theme} />
                          </>
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
      </EmailBody>
    </Html>
  );
}
