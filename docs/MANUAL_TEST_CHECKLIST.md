# Manual test checklist

Run `npm run screenshots` first and eyeball `artifacts/screenshots/*-375.png` and `*-600.png` for all 11 templates.
Use an entry with: title, location, mood, weather, 2 tags, bold/italic/H2/quote/list, 2 photos (one captioned), stamp, sign-off image, closing, name, P.S.
Repeat for **Typewriter, Postcard, Letterboxd, Bookstore Haul** (they differ most), then spot-check the rest.

## A. Paste into Gmail web (desktop Chrome, then Safari/Firefox)
- [ ] Press the wax seal; message says it copied "photos and all".
- [ ] Gmail compose: paste. Colours, fonts, rounded card, pills, quote bar, lists survive.
- [ ] Photos show inline and are not cropped; captions present; stamp top-right.
- [ ] Send to yourself, reopen: same look, no "message clipped" footer, no stray preheader text at the top.
- [ ] Dark mode in Gmail: text stays readable (backgrounds are explicit).
- [ ] Safari/Firefox: if rich copy is refused, the app says so and plain text is copied instead.

## B. Paste into Gmail iOS and Android apps
- [ ] Copy on desktop, send to phone, or copy from the phone browser and paste into the app.
- [ ] Note what is stripped (expected: some styling). The in-app note recommends the Google path. Record findings here.

## C. OAuth-delivered message (the reliable path)
- [ ] Sign in with Google on a phone browser. Consent screen lists only "Send email on your behalf" (plus basic profile).
- [ ] "Send to <you>" succeeds; message arrives in Inbox within seconds.
- [ ] Open in Gmail web, iOS, Android: styling identical across all three; photos render as inline CID images (also check they are not shown as attachments only).
- [ ] View original: multipart/related > multipart/alternative (text/plain + text/html) + inline image parts. Subject with emoji decodes correctly.
- [ ] Message HTML size under ~100KB (no clipping) with 8 photos.
- [ ] Sign out, then send: UI asks to sign in again. Revoke access in Google Account and retry: friendly error.
- [ ] With `NEXT_PUBLIC_ENABLE_DRAFTS=1`: sign in again (new consent adds compose), "Save as Gmail draft" creates a draft; check the "Open in Gmail" deep link lands on the draft (if not, it opens Drafts).

## D. .eml fallback
- [ ] Download .eml, open in Apple Mail / Outlook / Thunderbird: images embedded, styling intact.

## E. App behaviour
- [ ] Reload: draft, template, stamp, icons, theme, sound setting restored (photos are not saved by design).
- [ ] Light/dark/auto toggle; sound toggle plays a soft thunk on seal when on.
- [ ] 375px viewport: no horizontal scroll in editor or preview.
