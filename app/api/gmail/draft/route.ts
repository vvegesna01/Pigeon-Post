import { NextResponse, type NextRequest } from 'next/server';
import { DRAFTS_ENABLED } from '@/auth';
import { entrySchema } from '@/lib/entry';
import { buildMime, extractCidImages, toBase64Url } from '@/lib/mime';
import { renderLetter } from '@/lib/render';
import { getGoogleAccess, hasScope, readLimitedJson } from '@/lib/gmail-server';

export const runtime = 'nodejs';

/** Feature-flagged (NEXT_PUBLIC_ENABLE_DRAFTS=1). Creates a draft with gmail.compose and returns a deep link. */
export async function POST(req: NextRequest) {
  if (!DRAFTS_ENABLED) return NextResponse.json({ error: 'Drafts are not enabled.' }, { status: 404 });
  const access = await getGoogleAccess(req);
  if (!access) return NextResponse.json({ error: 'Sign in with Google first.' }, { status: 401 });
  if (!hasScope(access.scopes, 'gmail.compose')) return NextResponse.json({ error: 'The gmail.compose permission was not granted. Sign in again and allow it.' }, { status: 403 });

  let entry;
  try {
    entry = entrySchema.parse(await readLimitedJson(req));
  } catch (e) {
    const big = e instanceof Error && e.message === 'too-large';
    return NextResponse.json({ error: big ? 'Letter is too large. Remove a photo.' : 'Invalid letter.' }, { status: big ? 413 : 400 });
  }
  const { html, text } = await renderLetter(entry);
  const cid = extractCidImages(html);
  const mime = buildMime({ to: access.email, subject: entry.subject || 'Journal entry', html: cid.html, text, images: cid.images });

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/drafts', {
    method: 'POST',
    headers: { Authorization: `Bearer ${access.accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: { raw: toBase64Url(mime) } }),
  });
  if (!res.ok) return NextResponse.json({ error: 'Gmail could not create the draft.' }, { status: 502 });
  const d = (await res.json()) as { id: string; message?: { id: string } };
  // Deep link: opens the Drafts folder entry for this message in Gmail web.
  const link = d.message?.id ? `https://mail.google.com/mail/u/0/#drafts?compose=${d.message.id}` : 'https://mail.google.com/mail/u/0/#drafts';
  return NextResponse.json({ ok: true, id: d.id, link });
}
