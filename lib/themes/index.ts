import type { Theme } from './types';
import { typewriter } from './typewriter';
import { fall } from './fall';
import { spring } from './spring';
import { fieldnotes } from './fieldnotes';
import { oldletter } from './oldletter';
import { postcard } from './postcard';
import { food } from './food';
import { letterboxd } from './letterboxd';
import { haul } from './haul';
import { winter } from './winter';
import { plain } from './plain';
import { notebook } from './notebook';
import { zinediary } from './zinediary';
import { dossier } from './dossier';
import { indexcard } from './indexcard';

export type { Theme, FieldDef } from './types';

export const THEMES: Theme[] = [typewriter, notebook, zinediary, dossier, indexcard, fall, spring, fieldnotes, oldletter, postcard, food, letterboxd, haul, winter, plain];

/** Runtime registry so custom user themes can be added later (e.g. from JSON in localStorage). */
const custom = new Map<string, Theme>();
export function registerTheme(t: Theme) {
  custom.set(t.id, t);
}
export const allThemes = (): Theme[] => [...THEMES, ...custom.values()];
export function getTheme(id: string): Theme {
  return custom.get(id) ?? THEMES.find((t) => t.id === id) ?? typewriter;
}
