import { TREB, type Theme } from './types';
export const spring: Theme = {
  id: 'spring', name: 'Spring', desc: 'Soft greens and blossom pink.', layout: 'stack', header: 'plain',
  colors: { outer: '#e3f1e6', paper: '#fffefb', ink: '#2d4636', muted: '#6f8a78', accent: '#3d8a58', onAccent: '#ffffff', line: '#b9dcc4', soft: '#fbdbe5', pillInk: '#a24565' },
  fonts: { body: TREB, ui: TREB, head: TREB },
  border: '2px solid #b9dcc4', radius: '18px', pillBorder: '0', dash: 'dashed', size: 15, lineHeight: 1.7, pad: 28,
  photoFrame: 'border:4px solid #ffffff;outline:1px solid #b9dcc4;', sigAlign: 'center', sigWidth: 60,
  placeholder: 'What is new today?', fields: [],
};
