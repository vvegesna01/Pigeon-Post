import { SANS, SERIF, type Theme } from './types';
export const food: Theme = {
  id: 'food', name: 'Food Diary', desc: 'A menu card with a place sticker.', layout: 'stack', header: 'centered',
  colors: { outer: '#f7e5d6', paper: '#fffaf3', ink: '#3d2b24', muted: '#8a6e62', accent: '#d4472b', onAccent: '#ffffff', line: '#e9b9a8', soft: '#fbd9cc', pillInk: '#9b2f18', star: '#ecd2c7' },
  fonts: { body: SERIF, ui: SANS, head: SERIF },
  border: '3px double #d4472b', radius: '4px', pillBorder: '0', dash: 'dashed', size: 15, lineHeight: 1.7, pad: 28,
  photoFrame: 'border:6px solid #ffffff;outline:1px solid #e9b9a8;', sigAlign: 'center', sigWidth: 52,
  placeholder: 'What did it taste like?', titleField: 'place',
  fields: [
    { id: 'place', label: 'Place', type: 'text', ph: 'Restaurant or cafe name', sample: 'Corner cafe' },
    { id: 'frate', label: 'Rating', type: 'select', opts: ['1', '2', '3', '4', '5'], stars: true, sample: '4' },
  ],
};
