import { Letter, type LetterProps } from '../Letter';
import { letterboxd } from '@/lib/themes/letterboxd';

/** Letterboxd: all styling lives in lib/themes/letterboxd.ts; the layout is the shared Letter. */
export const Letterboxd = ({ entry }: Omit<LetterProps, 'theme'>) => <Letter entry={entry} theme={letterboxd} />;
