import { HELV, SANS, SERIF, type Theme } from './types';
const HALF = ['0.5', '1', '1.5', '2', '2.5', '3', '3.5', '4', '4.5', '5'];
export const letterboxd: Theme = {
  id: 'letterboxd', name: 'Letterboxd', desc: 'A dark film log with stars.', layout: 'stack', header: 'film',
  colors: { outer: '#0f1317', paper: '#1b222a', ink: '#cfd9e3', muted: '#8795a3', accent: '#3ad06f', onAccent: '#0f1317', line: '#2e3a46', soft: '#1b222a', pillInk: '#9fb0c0', heading: '#ffffff', star: '#3a4856' },
  fonts: { body: HELV, ui: SANS, head: SERIF },
  border: '0', radius: '6px', pillBorder: '1px solid #3a4856', dash: 'solid', size: 15, lineHeight: 1.7, pad: 24,
  photoFrame: '', sigAlign: 'left', sigWidth: 40,
  placeholder: 'What did you think of it?', titleField: 'film',
  fields: [
    { id: 'film', label: 'Film', type: 'text', ph: 'Film title', sample: 'Film title' },
    { id: 'year', label: 'Year', type: 'text', ph: '2024', max: 4, sample: '2024' },
    { id: 'lrate', label: 'Rating', type: 'select', opts: HALF, stars: true, sample: '4' },
    { id: 'watched', label: 'Watch', type: 'select', opts: ['First watch', 'Rewatch'], sample: 'First watch' },
    { id: 'with', label: 'Watched with', type: 'text', ph: 'Who was there?', sample: 'Friends' },
    { id: 'theater', label: 'Watched in theaters', type: 'check', sample: '1' },
  ],
};
