import { Typewriter } from './Typewriter';
import { Fall } from './Fall';
import { Spring } from './Spring';
import { FieldNotes } from './FieldNotes';
import { OldLetter } from './OldLetter';
import { Postcard } from './Postcard';
import { FoodDiary } from './FoodDiary';
import { Letterboxd } from './Letterboxd';
import { BookstoreHaul } from './BookstoreHaul';
import { Winter } from './Winter';
import { Plain } from './Plain';
import { RuledNotebook } from './RuledNotebook';
import { ZineDiary } from './ZineDiary';
import { ArchivalDossier } from './ArchivalDossier';
import { IndexCard } from './IndexCard';
import type { Entry } from '@/lib/entry';

export const TEMPLATE_COMPONENTS: Record<string, (p: { entry: Entry }) => React.JSX.Element> = {
  typewriter: Typewriter,
  notebook: RuledNotebook,
  zinediary: ZineDiary,
  dossier: ArchivalDossier,
  indexcard: IndexCard,
  fall: Fall,
  spring: Spring,
  fieldnotes: FieldNotes,
  oldletter: OldLetter,
  postcard: Postcard,
  food: FoodDiary,
  letterboxd: Letterboxd,
  haul: BookstoreHaul,
  winter: Winter,
  plain: Plain,
};
