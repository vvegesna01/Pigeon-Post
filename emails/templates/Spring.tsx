import { Letter, type LetterProps } from '../Letter';
import { spring } from '@/lib/themes/spring';

/** Spring: all styling lives in lib/themes/spring.ts; the layout is the shared Letter. */
export const Spring = ({ entry }: Omit<LetterProps, 'theme'>) => <Letter entry={entry} theme={spring} />;
