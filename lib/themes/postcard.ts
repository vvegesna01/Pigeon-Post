import { MONO, SERIF, type Theme } from './types';
export const postcard: Theme = {
  id: 'postcard', name: 'Postcard', desc: 'A banner, message and address side.', layout: 'menu', header: 'banner',
  colors: { outer: '#efe9dc', paper: '#fffdf8', ink: '#2b2a30', muted: '#74706a', accent: '#2e5c9b', onAccent: '#ffffff', line: '#b9b2a2', soft: '#dfe8f4', pillInk: '#244a7c' },
  fonts: { body: SERIF, ui: MONO, head: SERIF },
  border: '1px solid #cfc7b6', radius: '4px', pillBorder: '0', dash: 'solid', size: 14, lineHeight: 1.7, pad: 0,
  photoFrame: '', sigAlign: 'right', sigWidth: 44,
  placeholder: 'Wish you were here. Tell yourself why.', fields: [],
};
