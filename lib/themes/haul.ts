import { MONO, type Theme } from './types';
export const haul: Theme = {
  id: 'haul', name: 'Bookstore Haul', desc: 'A receipt for your new books.', layout: 'stack', header: 'receipt',
  colors: { outer: '#c7a276', paper: '#fbf6ea', ink: '#2b2620', muted: '#7a6e5c', accent: '#8a3b21', onAccent: '#ffffff', line: '#a8946f', soft: '#efe5cf', pillInk: '#5a4a35' },
  fonts: { body: MONO, ui: MONO, head: MONO },
  border: '1px dashed #a8946f', radius: '0', pillBorder: '0', dash: 'dashed', size: 13, lineHeight: 1.65, pad: 26,
  photoFrame: 'border:1px solid #a8946f;padding:4px;background:#ffffff;', sigAlign: 'center', sigWidth: 44,
  ornaments: { footer: 'THANK YOU · COME AGAIN', footerStyle: 'receipt' },
  placeholder: 'What did you bring home, and why those?', titleField: 'store',
  fields: [
    { id: 'store', label: 'Bookstore', type: 'text', ph: 'Bookstore name', sample: 'Your bookstore' },
    { id: 'books', label: 'Books', type: 'area', ph: 'One book per line: Title, Author', sample: 'First book, Author\nSecond book, Author' },
  ],
};
