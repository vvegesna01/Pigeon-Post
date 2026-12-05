import { render } from '@react-email/render';
import { createElement } from 'react';
import type { Entry } from './entry';
import { plainText } from './plain';
import { Letter } from '@/emails/Letter';
import { TEMPLATE_COMPONENTS } from '@/emails/templates';

/** Gmail clips message HTML beyond ~102KB. We warn above this (measured on the CID version). */
export const GMAIL_CLIP_BYTES = 100 * 1024;

export type Rendered = { html: string; text: string };

/**
 * THE one renderer. The live preview, the clipboard copy, the .eml and the Gmail message all call this,
 * so they cannot drift apart. Images are inline data: URIs here; lib/mime.ts swaps them for cid: parts.
 */
export async function renderLetter(entry: Entry): Promise<Rendered> {
  const Component = TEMPLATE_COMPONENTS[entry.tpl];
  const el = Component ? createElement(Component, { entry }) : createElement(Letter, { entry });
  // React streaming leaves <!--$--> markers; drop all non-conditional comments to keep the HTML clean and small.
  const html = (await render(el, { pretty: false })).replace(/<!--(?!\[if|<!)[\s\S]*?-->/g, '');
  return { html, text: plainText(entry) };
}

/** The <body> contents only — what goes on the clipboard so pasting does not carry <html>/<head>. */
export function bodyFragment(html: string): string {
  const m = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  const inner = m ? m[1] : html;
  // The hidden preheader <div data-skip-in-text> is for inbox previews only; do not paste it into a draft.
  return inner.replace(/<div[^>]*data-skip-in-text[^>]*>[\s\S]*?<\/div><\/div>/i, '');
}

export const byteLength = (s: string) => new TextEncoder().encode(s).length;
