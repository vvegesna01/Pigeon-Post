import { Letter, type LetterProps } from '../Letter';
import { typewriter } from '@/lib/themes/typewriter';

/** Typewriter: all styling lives in lib/themes/typewriter.ts; the layout is the shared Letter. */
export const Typewriter = ({ entry }: Omit<LetterProps, 'theme'>) => <Letter entry={entry} theme={typewriter} />;
