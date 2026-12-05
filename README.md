# Pigeon Post

Write a journal entry, pick a template, and get it into **your own Gmail** as a styled email. There is no email service behind it (no Resend/SMTP/Postmark). Delivery is either a clipboard paste or your own Google account via OAuth.

Stack: Next.js (App Router) · TypeScript · Tailwind v4 · Zod · React Email · Auth.js (Google). No database; drafts autosave to `localStorage`.

## How it works

```
Entry (Zod) ──► renderLetter() ──► React Email template (one per theme) ──► HTML
                    │                         │
        preview iframe / clipboard      server: MIME multipart/related + CID images ──► Gmail API
```

The **same** `renderLetter()` feeds the live preview, the clipboard copy, the `.eml` and the Gmail message, so they cannot drift. The server never trusts client HTML: it re-validates the entry and re-renders.

Delivery paths:
1. **Copy rich HTML** (desktop): `text/html` + `text/plain` via `ClipboardItem`, with a selection + `execCommand` fallback. Mobile Gmail may strip pasted styling.
2. **Google OAuth** (reliable, esp. mobile): `POST /api/gmail/send` sends to the signed-in user's own address (`gmail.send`). Optional `POST /api/gmail/draft` (`gmail.compose`) behind `NEXT_PUBLIC_ENABLE_DRAFTS=1`. Mobile devices see this path first.
3. **.eml download** (CID-embedded images) as a fallback.

Tokens live only in Auth.js's encrypted JWT cookie (no token DB) and are never copied into the client-visible session.

## Project layout

| Path | What |
| --- | --- |
| `components/editor` | EntryForm, TagInput, PhotoUploader, StampMaker, SignOffPanel, TemplatePicker, WaxSeal |
| `components/preview` | LetterPreview (iframe), DeliveryPanel, GoogleDelivery |
| `emails/` | `Letter.tsx` + primitives (Header, Body, Photo, SignOff, Footer) + one component per template in `templates/` |
| `lib/themes/` | One token file per template |
| `lib/` | markdown→blocks, canvas (stamp, postmark, wax seal), MIME builder, clipboard, render, entry schema |
| `app/api/` | `auth`, `gmail/send`, `gmail/draft` |

### Adding a template
Create `lib/themes/mytheme.ts` exporting a `Theme` (colours, fonts, border, ornaments, kicker, `layout: 'stack' | 'menu'`, header style, optional extra fields) and add it to `THEMES` in `lib/themes/index.ts`. It renders through the shared `Letter` automatically; `emails/templates/` entries are optional thin wrappers. Custom user themes can call `registerTheme()` with the same shape.

### Email rules (enforced by tests)
Table layout, inline styles only, `bgcolor` backups, 600px max, no `<style>`, no flex/grid, web-safe font stacks, explicit bg + text colour on cells, alt text on every image, photos compressed client-side to ≤760px JPEG, HTML under ~100KB (Gmail clips beyond that; the app warns).

## Local development

```bash
npm install
cp .env.example .env.local   # fill in values (see below)
npm run dev
```

Scripts: `npm test` · `npm run test:update` · `npm run render:templates` · `npm run screenshots` (needs `npx playwright install chromium`) · `npm run lint` (typecheck).

## Google Cloud setup (step by step)

1. **Create a project** at <https://console.cloud.google.com/> → project picker → *New project*.
2. **Enable the Gmail API**: *APIs & Services → Library → Gmail API → Enable*.
3. **Configure the OAuth consent screen** (*APIs & Services → OAuth consent screen*, now called *Google Auth Platform*):
   - *Audience / User type*: **External** (Internal only if everyone is in your Google Workspace org).
   - App name, support email, logo (optional), app domain links (home page, privacy policy), developer contact email.
   - **Authorized domains**: your Vercel/custom domain.
   - **Data access (scopes)**: add `.../auth/gmail.send` (and `.../auth/gmail.compose` only if you will enable drafts). `openid`, `email`, `profile` are added automatically.
   - **Test users**: while in *Testing*, add every Google account that will sign in.
4. **Create credentials**: *Credentials → Create credentials → OAuth client ID → Web application*.
   - Authorized JavaScript origins: `http://localhost:3000` and `https://YOUR-DOMAIN`.
   - **Authorized redirect URIs** (Auth.js): `http://localhost:3000/api/auth/callback/google` and `https://YOUR-DOMAIN/api/auth/callback/google`.
   - Copy the client ID and secret.
5. **Environment variables** (locally in `.env.local`, on Vercel under *Project → Settings → Environment Variables*): `AUTH_SECRET` (`npx auth secret`), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Optional: `NEXT_PUBLIC_ENABLE_DRAFTS=1`. Redeploy after changing them (the draft flag is baked in at build time).
6. Preview deployments get new URLs; Google does not allow wildcard redirect URIs, so test OAuth on your stable production/custom domain.

## Deploy to Vercel

Import the repo, add the three env vars above, deploy, then add the production redirect URI from step 4. No paid services are required; the Vercel Hobby plan is enough for personal use (Vercel body limit is 4.5MB, which is why photos are compressed client-side).

## Google scope classification, verification and limits

Researched December 2026 from Google's docs. **Re-check the linked pages before launch; Google changes these rules.**

| Scope | Classification | What it means for you |
| --- | --- | --- |
| `gmail.send` | **Sensitive** | Needs OAuth app verification (brand + scope justification, demo video, privacy policy, verified domain). **No** third-party security assessment. |
| `gmail.compose` | **Restricted** | Needs verification **plus** a CASA third-party security assessment (and possibly periodic re-assessment / Letter of Assessment) for public apps. Exempt only if used solely within your own Workspace organisation. |

So the default build requests only `gmail.send` to avoid the restricted-scope assessment, which is why drafts are feature-flagged. Turn drafts on only for personal/testing use, or if you are prepared to complete the restricted-scope process.

**Testing mode limits** (publishing status *Testing*, external users):
- Only users listed as **test users** can sign in, up to **100**.
- Consent shows an "unverified app" warning.
- Refresh tokens expire after **7 days** (when scopes beyond basic identity are requested), so users must sign in again weekly. This app handles it by prompting re-sign-in.
- Moving to *In production* removes the 7-day expiry; without verification, users still see the unverified warning and there is a cap on new user grants until verified. A Workspace admin can mark the app trusted to bypass these limits for their org.

**Verification checklist (sensitive scope):** verified domain in Search Console · public home page describing the app · privacy policy linked on the home page and consent screen that states what Gmail access is used for (sending the user's own letter, nothing read or stored; Google's Limited Use policy applies) · scope justification · demo video showing the OAuth flow and `gmail.send` in use · branding review. Plan for days to weeks of review.

Sources: [Choose Gmail API scopes](https://developers.google.com/workspace/gmail/api/auth/scopes) · [Restricted scopes](https://support.google.com/cloud/answer/13464325) · [Requesting minimum scopes](https://support.google.com/cloud/answer/13807380) · [OAuth app state overview](https://developers.google.com/identity/protocols/oauth2/production-readiness/overview) · [Manage app audience](https://support.google.com/cloud/answer/15549945) · [Workspace API user data policy](https://developers.google.com/gmail/api/policy).

## Known caveats
- The Gmail draft deep link (`#drafts?compose=<messageId>`) is a best-effort pattern and is not documented by Google; if it fails Gmail still shows the draft in Drafts. Verify with the manual checklist.
- Photos are not persisted between visits (by design, localStorage quota). Icons, stamp, draft text are.
- `markdown`, mood/weather, sound toggle, wax-seal image and canvas postmark are new in this port; the legacy single-file app is kept as `legacy-index.html` for reference.

## Testing
`npm test` runs unit tests for the markdown converter and MIME builder, plus a snapshot and email-rules lint per template (`tests/`). See [docs/MANUAL_TEST_CHECKLIST.md](docs/MANUAL_TEST_CHECKLIST.md) for Gmail web, Gmail iOS/Android and OAuth-delivered checks.
