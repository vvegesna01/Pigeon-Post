import { Letter, type LetterProps } from '../Letter';
import { haul } from '@/lib/themes/haul';

/** BookstoreHaul: all styling lives in lib/themes/haul.ts; the layout is the shared Letter. */
export const BookstoreHaul = ({ entry }: Omit<LetterProps, 'theme'>) => <Letter entry={entry} theme={haul} />;
