import { z } from 'zod';
import { clip, formatDate, todayISO } from './utils';
import { getTheme } from './themes';

const dataUrl = z
  .string()
  .max(600_000)
  .regex(/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/, 'must be an image data URL');

export const MOODS = ['😊 Happy', '😌 Calm', '🥰 Grateful', '🤩 Excited', '😴 Tired', '😕 Meh', '😢 Sad', '😤 Stressed'] as const;
export const WEATHERS = ['☀️ Sunny', '⛅ Partly cloudy', '☁️ Cloudy', '🌧️ Rainy', '⛈️ Stormy', '❄️ Snowy', '🌫️ Foggy', '💨 Windy'] as const;

export const photoSchema = z.object({
  id: z.string().max(40),
  src: dataUrl,
  caption: z.string().max(160).default(''),
});

export const entrySchema = z.object({
  to: z.string().max(254).default(''),
  tpl: z.string().max(40).default('typewriter'),
  title: z.string().max(120).default(''),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).default(() => todayISO()),
  loc: z.string().max(80).default(''),
  tags: z.array(z.string().max(24)).max(8).default([]),
  mood: z.string().max(40).default(''),
  weather: z.string().max(40).default(''),
  text: z.string().max(20_000).default(''),
  fields: z.record(z.string(), z.string().max(2000)).default({}),
  photos: z.array(photoSchema).max(8).default([]),
  stamp: z.union([dataUrl, z.literal('')]).default(''),
  stampLand: z.boolean().default(false),
  signoff: z
    .object({
      closing: z.string().max(80).default(''),
      name: z.string().max(80).default(''),
      ps: z.string().max(500).default(''),
      image: z.union([dataUrl, z.literal('')]).default(''),
    })
    .default({ closing: '', name: '', ps: '', image: '' }),
  subject: z.string().max(200).default(''),
});

export type Entry = z.infer<typeof entrySchema>;
export type Photo = z.infer<typeof photoSchema>;

export const emptyEntry = (): Entry => entrySchema.parse({});

export function fieldValues(e: Entry): Record<string, string> {
  const t = getTheme(e.tpl);
  const o: Record<string, string> = {};
  t.fields.forEach((f) => (o[f.id] = (e.fields[f.id] || '').trim()));
  return o;
}

export function entryTitle(e: Entry): string {
  if (e.title.trim()) return e.title.trim();
  const tf = getTheme(e.tpl).titleField;
  return tf ? (e.fields[tf] || '').trim() : '';
}

export function hasContent(e: Entry): boolean {
  const fv = fieldValues(e);
  return !!e.text.trim() || e.photos.length > 0 || Object.values(fv).some(Boolean);
}

/** "16 Oct, 2026 | Title" or just the date. */
export function autoSubject(e: Entry): string {
  const s = formatDate(e.date);
  const t = entryTitle(e);
  return t ? `${s} | ${clip(t, 60)}` : s;
}

export function sampleEntry(base: Entry): Entry {
  const t = getTheme(base.tpl);
  const fields: Record<string, string> = {};
  t.fields.forEach((f) => (fields[f.id] = f.sample || ''));
  return {
    ...base,
    loc: base.loc.trim() || 'Your location',
    tags: base.tags.length ? base.tags : ['tag'],
    text:
      'Today felt **slower** than I expected, in a good way. I made tea, opened the window, and wrote this down before I could forget it.\n\n> More of that, please.\n\n- tea\n- window\n- a page of my own',
    fields,
    photos: [],
  };
}
