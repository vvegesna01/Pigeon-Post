import { Letter, type LetterProps } from '../Letter';
import { winter } from '@/lib/themes/winter';

/** Winter: all styling lives in lib/themes/winter.ts; the layout is the shared Letter. */
export const Winter = ({ entry }: Omit<LetterProps, 'theme'>) => <Letter entry={entry} theme={winter} />;
