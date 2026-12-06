import { Letter, type LetterProps } from '../Letter';
import { zinediary } from '@/lib/themes/zinediary';

export const ZineDiary = ({ entry }: Omit<LetterProps, 'theme'>) => <Letter entry={entry} theme={zinediary} />;
