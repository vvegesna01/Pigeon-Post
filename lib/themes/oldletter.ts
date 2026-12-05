import { SERIF, type Theme } from './types';
export const oldletter: Theme = {
  id: 'oldletter', name: 'Old Letter', desc: 'Parchment, "Dear me," and a sign-off.', layout: 'stack', header: 'letter',
  colors: { outer: '#d8c7a0', paper: '#f3e6c6', ink: '#3a2a1a', muted: '#7b6244', accent: '#7a4b24', onAccent: '#ffffff', line: '#c9ac74', soft: '#e8d6ac', pillInk: '#5e3b1c' },
  fonts: { body: SERIF, ui: SERIF, head: SERIF },
  border: '1px solid #b99c63', radius: '2px', pillBorder: '0', dash: 'solid', size: 16, lineHeight: 1.8, pad: 34,
  photoFrame: 'background:#fbf4e3;padding:8px 8px 22px;border:1px solid #cdb27a;', sigAlign: 'left', sigWidth: 48,
  ornaments: { salutation: 'Dear me,', defaultClosing: 'Yours, always,', defaultName: 'me' },
  placeholder: 'Write it the way you would to an old friend.', fields: [],
};
