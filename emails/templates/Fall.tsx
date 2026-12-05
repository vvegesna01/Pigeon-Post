import { Letter, type LetterProps } from '../Letter';
import { fall } from '@/lib/themes/fall';

/** Fall: all styling lives in lib/themes/fall.ts; the layout is the shared Letter. */
export const Fall = ({ entry }: Omit<LetterProps, 'theme'>) => <Letter entry={entry} theme={fall} />;
