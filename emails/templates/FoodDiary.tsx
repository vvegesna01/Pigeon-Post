import { Letter, type LetterProps } from '../Letter';
import { food } from '@/lib/themes/food';

/** FoodDiary: all styling lives in lib/themes/food.ts; the layout is the shared Letter. */
export const FoodDiary = ({ entry }: Omit<LetterProps, 'theme'>) => <Letter entry={entry} theme={food} />;
