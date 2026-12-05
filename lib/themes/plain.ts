import { SANS, type Theme } from './types';
export const plain: Theme = {
  id: 'plain', name: 'Plain', desc: 'Clean and simple.', layout: 'stack', header: 'plain',
  colors: { outer: '#ffffff', paper: '#ffffff', ink: '#222222', muted: '#777777', accent: '#222222', onAccent: '#ffffff', line: '#e0e0e0', soft: '#f0f0f0', pillInk: '#333333' },
  fonts: { body: SANS, ui: SANS, head: SANS },
  border: '1px solid #e5e5e5', radius: '0', pillBorder: '0', dash: 'solid', size: 15, lineHeight: 1.65, pad: 24,
  photoFrame: '', sigAlign: 'left', sigWidth: 44,
  placeholder: 'Start anywhere. Write the way you would tell a friend.', fields: [],
};
