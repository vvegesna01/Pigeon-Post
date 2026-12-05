import { Letter, type LetterProps } from '../Letter';
import { plain } from '@/lib/themes/plain';

/** Plain: all styling lives in lib/themes/plain.ts; the layout is the shared Letter. */
export const Plain = ({ entry }: Omit<LetterProps, 'theme'>) => <Letter entry={entry} theme={plain} />;
