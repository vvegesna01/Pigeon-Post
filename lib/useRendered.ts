'use client';
import { useEffect, useState } from 'react';
import type { Entry } from './entry';
import { renderLetter, type Rendered } from './render';

export type RenderState = (Rendered & { for: Entry }) | null;

/** Re-renders the shared React Email template whenever the entry changes (debounced a touch). */
export function useRendered(entry: Entry, delay = 120): RenderState {
  const [state, setState] = useState<RenderState>(null);
  useEffect(() => {
    let live = true;
    const t = setTimeout(() => {
      renderLetter(entry).then((r) => live && setState({ ...r, for: entry })).catch(() => live && setState(null));
    }, delay);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [entry, delay]);
  return state;
}
