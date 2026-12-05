import { Letter, type LetterProps } from '../Letter';
import { oldletter } from '@/lib/themes/oldletter';

/** OldLetter: all styling lives in lib/themes/oldletter.ts; the layout is the shared Letter. */
export const OldLetter = ({ entry }: Omit<LetterProps, 'theme'>) => <Letter entry={entry} theme={oldletter} />;
