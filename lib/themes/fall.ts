import { SANS, SERIF, type Theme } from './types';
export const fall: Theme = {
  id: 'fall', name: 'Fall', desc: 'Rust, gold and woodsmoke.', layout: 'stack', header: 'plain',
  colors: { outer: '#f1dcc0', paper: '#fff8ee', ink: '#4a2c17', muted: '#8a6a4f', accent: '#b5521b', onAccent: '#ffffff', line: '#d89b2b', soft: '#f6d9b5', pillInk: '#8a3d12' },
  fonts: { body: SERIF, ui: SANS, head: SERIF },
  border: '2px solid #e0b27f', radius: '10px', pillBorder: '0', dash: 'dotted', size: 15, lineHeight: 1.7, pad: 28,
  photoFrame: 'background:#ffffff;padding:6px;border:1px solid #e0b27f;', sigAlign: 'right', sigWidth: 56,
  placeholder: 'What did the season give you today?', fields: [],
};
