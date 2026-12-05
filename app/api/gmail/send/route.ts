import { NextResponse, type NextRequest } from 'next/server';
import { entrySchema } from '@/lib/entry';
import { buildMime, extractCidImages, toBase64Url } from '@/lib/mime';
import { renderLetter } from '@/lib/render';
import { getGoogleAccess, hasScope, readLimitedJson } from '@/lib/gmail-server';

export const runtime = 'nodejs';

/** Sends the rendered letter to the signed-in user's OWN address using their gmail.send grant. */
export async function POST(req: NextRequest) {
  const access = await getGoogleAccess(req);
  if (!access) return NextResponse.json({ error: 'Sign in with Google first.' }, { status: 401 });
  if (!hasScope(access.scopes, 'gmail.send')) return NextResponse.json({ error: 'The gmail.send permission was not granted. Sign in again and allow it.' }, { status: 403 });

  let entry;
  try {
    entry = entrySchema.parse(await readLimitedJson(req));
  } catch (e) {
    const big = e instanceof Error && e.message === 'too-large';
    return NextResponse.json({ error: big ? 'Letter is too large. Remove a photo.' : 'Invalid letter.' }, { status: big ? 413 : 400 });
  }

  // Same React Email component as the preview; the recipient is always the signed-in user, never client-supplied.
  const { html, text } = await renderLetter(entry);
  const cid = extractCidImages(html);
  const mime = buildMime({ to: access.email, subject: entry.subject || 'Journal entry', html: cid.html, text, images: cid.images });

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: { Authorization: `Bearer ${access.accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ raw: toBase64Url(mime) }),
  });
  if (!res.ok) {
    return NextResponse.json({ error: res.status === 401 || res.status === 403 ? 'Google rejected the request. Sign out and back in.' : 'Gmail could not send the message.' }, { status: 502 });
  }
  const data = (await res.json()) as { id: string };
  return NextResponse.json({ ok: true, id: data.id, to: access.email });
}
