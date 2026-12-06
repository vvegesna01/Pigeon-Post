import { Letter, type LetterProps } from '../Letter';
import { indexcard } from '@/lib/themes/indexcard';

export const IndexCard = ({ entry }: Omit<LetterProps, 'theme'>) => <Letter entry={entry} theme={indexcard} />;
