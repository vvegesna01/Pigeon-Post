import { MONO, type Theme } from './types';
export const typewriter: Theme = {
  id: 'typewriter', name: 'Typewriter', desc: 'Typed memo on cream paper.', layout: 'stack', header: 'plain',
  colors: { outer: '#e6e0d1', paper: '#f6f2e7', ink: '#222220', muted: '#6c6759', accent: '#a02c20', onAccent: '#ffffff', line: '#a02c20', soft: '#ebe4d2', pillInk: '#5a2a22' },
  fonts: { body: MONO, ui: MONO, head: MONO },
  border: '1px solid #cfc7b3', radius: '2px', pillBorder: '0', dash: 'dashed', size: 14, lineHeight: 1.7, pad: 28, upperHeading: true,
  photoFrame: 'border:1px solid #222220;padding:5px;background:#ffffff;', sigAlign: 'center', sigWidth: 46,
  ornaments: { footer: '— 30 —', footerStyle: 'center' },
  placeholder: 'Strike the keys. Say what happened.', fields: [],
};
