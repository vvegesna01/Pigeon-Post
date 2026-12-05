import { Letter, type LetterProps } from '../Letter';
import { postcard } from '@/lib/themes/postcard';

/** Postcard: all styling lives in lib/themes/postcard.ts; the layout is the shared Letter. */
export const Postcard = ({ entry }: Omit<LetterProps, 'theme'>) => <Letter entry={entry} theme={postcard} />;
