import { Letter, type LetterProps } from '../Letter';
import { fieldnotes } from '@/lib/themes/fieldnotes';

/** FieldNotes: all styling lives in lib/themes/fieldnotes.ts; the layout is the shared Letter. */
export const FieldNotes = ({ entry }: Omit<LetterProps, 'theme'>) => <Letter entry={entry} theme={fieldnotes} />;
