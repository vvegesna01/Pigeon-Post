import { Letter, type LetterProps } from '../Letter';
import { notebook } from '@/lib/themes/notebook';

export const RuledNotebook = ({ entry }: Omit<LetterProps, 'theme'>) => <Letter entry={entry} theme={notebook} />;
