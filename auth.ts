import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import type { JWT } from 'next-auth/jwt';

/** Minimum scopes: gmail.send only by default. gmail.compose is requested only when drafts are enabled. */
export const DRAFTS_ENABLED = process.env.NEXT_PUBLIC_ENABLE_DRAFTS === '1';
export const SCOPES = ['openid', 'email', 'profile', 'https://www.googleapis.com/auth/gmail.send', ...(DRAFTS_ENABLED ? ['https://www.googleapis.com/auth/gmail.compose'] : [])];

export async function refreshAccessToken(token: JWT): Promise<JWT> {
  try {
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        grant_type: 'refresh_token',
        refresh_token: String(token.refreshToken),
      }),
    });
    const data = await res.json();
    if (!res.ok) throw data;
    return {
      ...token,
      accessToken: data.access_token,
      expiresAt: Math.floor(Date.now() / 1000) + Number(data.expires_in),
      refreshToken: data.refresh_token ?? token.refreshToken,
      error: undefined,
    };
  } catch {
    return { ...token, error: 'RefreshFailed' };
  }
}

// JWT strategy, no database. Tokens live only in Auth.js's encrypted session cookie.
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      authorization: { params: { scope: SCOPES.join(' '), access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true' } },
    }),
  ],
  session: { strategy: 'jwt', maxAge: 60 * 60 * 24 * 7 },
  callbacks: {
    async jwt({ token, account }) {
      if (account) {
        return { ...token, accessToken: account.access_token, refreshToken: account.refresh_token, expiresAt: account.expires_at, scope: account.scope };
      }
      if (typeof token.expiresAt === 'number' && Date.now() / 1000 > token.expiresAt - 60 && token.refreshToken) {
        return refreshAccessToken(token);
      }
      return token;
    },
    // Never copy tokens into the client-visible session; server routes read them with getToken().
    async session({ session, token }) {
      session.scopes = typeof token.scope === 'string' ? token.scope.split(' ') : [];
      session.error = token.error as string | undefined;
      return session;
    },
  },
});
