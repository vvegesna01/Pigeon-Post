import { HELV, type Theme } from './types';
export const fieldnotes: Theme = {
  id: 'fieldnotes', name: 'Field Notes', desc: 'Kraft cover and a boxed header.', layout: 'stack', header: 'boxed',
  colors: { outer: '#b08d57', paper: '#f6f3ea', ink: '#26262a', muted: '#6b685f', accent: '#c4402b', onAccent: '#ffffff', line: '#26262a', soft: '#ebe7da', pillInk: '#26262a' },
  fonts: { body: HELV, ui: HELV, head: HELV },
  border: '0', radius: '2px', pillBorder: '0', dash: 'solid', size: 14, lineHeight: 1.65, pad: 24,
  photoFrame: 'border:1px solid #26262a;', sigAlign: 'left', sigWidth: 44, kicker: 'FIELD NOTES',
  placeholder: 'Observe. Note it down.', fields: [],
};
