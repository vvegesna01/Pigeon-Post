import { SANS, SERIF, type Theme } from './types';
export const winter: Theme = {
  id: 'winter', name: 'Winter', desc: 'Cool blues and quiet type.', layout: 'stack', header: 'plain',
  colors: { outer: '#dce8f2', paper: '#fbfdff', ink: '#1f3552', muted: '#5f7a93', accent: '#3a7ca8', onAccent: '#ffffff', line: '#b9d0e2', soft: '#e1eef8', pillInk: '#2b6288' },
  fonts: { body: SERIF, ui: SANS, head: SERIF },
  border: '1px solid #b9d0e2', radius: '6px', pillBorder: '0', dash: 'solid', size: 15, lineHeight: 1.75, pad: 30,
  photoFrame: 'border:1px solid #b9d0e2;padding:4px;background:#ffffff;', sigAlign: 'center', sigWidth: 52,
  placeholder: 'Something quiet from today.', fields: [],
};
