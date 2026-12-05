import { getToken } from 'next-auth/jwt';
import type { NextRequest } from 'next/server';
import { refreshAccessToken } from '@/auth';

export const MAX_BODY_BYTES = 4 * 1024 * 1024; // Vercel's function body limit is 4.5MB

/** Reads the Google access token from the encrypted Auth.js cookie. It is never sent to the browser. */
export async function getGoogleAccess(req: NextRequest): Promise<{ email: string; accessToken: string; scopes: string[] } | null> {
  const secure = req.nextUrl.protocol === 'https:';
  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET,
    secureCookie: secure,
    salt: secure ? '__Secure-authjs.session-token' : 'authjs.session-token',
  });
  if (!token?.email || !token.accessToken) return null;
  let t = token;
  if (typeof t.expiresAt === 'number' && Date.now() / 1000 > t.expiresAt - 30) {
    if (!t.refreshToken) return null;
    t = await refreshAccessToken(t);
    if (t.error || !t.accessToken) return null;
  }
  return { email: t.email!, accessToken: t.accessToken!, scopes: typeof t.scope === 'string' ? t.scope.split(' ') : [] };
}

export const hasScope = (scopes: string[], short: 'gmail.send' | 'gmail.compose') => scopes.includes(`https://www.googleapis.com/auth/${short}`);

/** Reads + validates the JSON body with a hard size cap. */
export async function readLimitedJson(req: NextRequest): Promise<unknown> {
  const len = Number(req.headers.get('content-length') || 0);
  if (len > MAX_BODY_BYTES) throw new Error('too-large');
  const text = await req.text();
  if (text.length > MAX_BODY_BYTES) throw new Error('too-large');
  return JSON.parse(text);
}
