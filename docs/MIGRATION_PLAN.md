# Pigeon Post: migration plan

Source of truth: `index.html` (legacy, single file; `pigeon-post.html` was not present and
`pigeon-post-gmail-compatible-all-original-templates.html` is byte-identical to it).

## What the reference actually has
- 11 templates as inline token objects (`th`) plus a layout `v`: stack, boxed, letter, postcard, menu, film, receipt.
- Extra fields: Food (place, rating), Letterboxd (film, year, rating, watch, with, theater), Haul (store, books).
- Title, date, location, tags (max 8), plain textarea, word count, autosave, subject auto/manual.
- Photos (max 8, compressed), stamp maker (perforated canvas, portrait/landscape), sign-off icons (max 12, localStorage).
- Wax-seal copy button (CSS), SVG postmark, .eml download (CID), copy subject, copy plain text, theme toggle.

## Gaps vs. the brief (new work, not a port)
| Brief item | Reference | Plan |
| --- | --- | --- |
| bold/italic/H2/quote/list | none (plain paragraphs) | new `lib/markdown.ts` markdown to blocks, rendered by shared `Body` primitive |
| mood / weather | none | new optional fields, shown in header meta line |
| sound toggle | none | new, WebAudio-synthesised seal "thunk" (no asset), off by default, persisted |
| wax-seal sign-off image | CSS seal button only | new canvas PNG, selectable as sign-off image |
| postmark PNG | SVG, UI only | canvas PNG, usable inside the letter |

## Target structure
```
app/            layout, page, api/auth/[...nextauth], api/gmail/send, api/gmail/draft
components/editor/   EntryForm TagInput PhotoUploader StampMaker SignOffPanel TemplatePicker WaxSeal
components/preview/  LetterPreview DeliveryPanel
emails/         primitives (Header Body Photo SignOff Footer) + one component per template
lib/            markdown, themes/*.ts (tokens), canvas (stamp/postmark/seal), mime, clipboard, entry (zod), render
tests/ scripts/ docs/
```

## Key decisions
1. **One renderer.** `emails/Letter.tsx` takes `(Entry, Theme)`; `render()` from `@react-email/render` produces the HTML.
   Preview (client), clipboard (client) and Gmail (server) all call the same `renderLetter()`.
   The server re-validates the entry with Zod and re-renders; it never trusts client HTML.
2. **Templates = token files.** `Theme { colors, fonts, border, radius, ornaments, kicker, layout: 'stack'|'menu', ... }`.
   Layout variants beyond stack/menu (boxed, letter, postcard, film, receipt) are expressed as
   `layout: 'stack'|'menu'` plus ornament/kicker flags, so each template is one token file. A custom user theme is a JSON of the same shape.
3. **Email rules** enforced by a lint test: no `<style>`, no flex/grid, bgcolor attrs, 600px max, alt on every img, size < 100KB.
4. **Images**: data URIs in the preview and clipboard; CID parts in the Gmail message and .eml (same HTML, `data:` swapped to `cid:` by one function).
5. **Auth**: Auth.js v5, JWT strategy, tokens only in the encrypted cookie. Scope `gmail.send` by default; `gmail.compose` only when `NEXT_PUBLIC_ENABLE_DRAFTS=1`.
6. **Payload limits**: Vercel body limit is 4.5MB, so photos are compressed to <=760px JPEG client-side and the API rejects bigger bodies.

## Commit plan
1. scaffold + UI parity  2. React Email templates + shared rendering  3. canvas stamp/seal/postmark
4. Auth.js + Gmail send  5. Gmail drafts behind flag  6. tests + polish + README
