import { entrySchema, type Entry } from '@/lib/entry';

// A tiny valid 1x1 JPEG and PNG so renders are deterministic and small.
export const JPEG = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
export const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

const TEXT = `Today felt **slower** than I expected, in *a good way*.

## Small things

> More of that, please.

- tea
- open window
- a page of my own

1. wrote it down
2. posted it to myself`;

export function fixture(tpl: string, over: Partial<Entry> = {}): Entry {
  return entrySchema.parse({
    to: 'me@example.com',
    tpl,
    title: 'A slow Sunday',
    date: '2026-10-16',
    loc: 'Boston, MA',
    tags: ['slow', 'tea'],
    mood: '😌 Calm',
    weather: '🌧️ Rainy',
    text: TEXT,
    fields: {
      place: 'Corner cafe', frate: '4',
      film: 'Perfect Days', year: '2023', lrate: '4.5', watched: 'Rewatch', with: 'Friends', theater: '1',
      store: 'The Book Nook', books: 'First book, Author\nSecond book, Author',
    },
    photos: [{ id: 'a', src: JPEG, caption: 'The view' }, { id: 'b', src: JPEG, caption: '' }],
    stamp: PNG,
    signoff: { closing: 'Until tomorrow,', name: 'Me', ps: 'Buy *more* tea.', image: PNG },
    ...over,
  });
}
