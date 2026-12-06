import { Letter, type LetterProps } from '../Letter';
import { dossier } from '@/lib/themes/dossier';

export const ArchivalDossier = ({ entry }: Omit<LetterProps, 'theme'>) => <Letter entry={entry} theme={dossier} />;
