import { describe, expect, it } from 'vitest';
import { blocksToPlain, markdownToBlocks, parseInline } from '@/lib/markdown';

describe('markdownToBlocks', () => {
  it('splits paragraphs and keeps single newlines as <br>', () => {
    const b = markdownToBlocks('one\ntwo\n\nthree');
    expect(b).toHaveLength(2);
    expect(b[0]).toEqual({ t: 'p', c: [{ t: 'text', v: 'one' }, { t: 'br' }, { t: 'text', v: 'two' }] });
  });
  it('parses bold and italic, nested', () => {
    expect(parseInline('a **b *c*** d')).toEqual([
      { t: 'text', v: 'a ' },
      { t: 'bold', c: [{ t: 'text', v: 'b ' }, { t: 'italic', c: [{ t: 'text', v: 'c' }] }] },
      { t: 'text', v: ' d' },
    ]);
  });
  it('does not italicise snake_case or lone asterisks', () => {
    expect(parseInline('snake_case_name')).toEqual([{ t: 'text', v: 'snake_case_name' }]);
    expect(parseInline('2 * 3 = 6')).toEqual([{ t: 'text', v: '2 * 3 = 6' }]);
  });
  it('honours escapes', () => {
    expect(parseInline('\\*not\\*')).toEqual([{ t: 'text', v: '*not*' }]);
  });
  it('parses H2, quote, ul and ol', () => {
    const b = markdownToBlocks('## Hi\n\n> q1\n> q2\n\n- a\n- b\n\n1. x\n2. y');
    expect(b.map((x) => x.t)).toEqual(['h2', 'quote', 'ul', 'ol']);
    expect((b[2] as { items: unknown[] }).items).toHaveLength(2);
  });
  it('treats html as plain text (escaping is the renderer\'s job)', () => {
    expect(parseInline('<script>x</script>')).toEqual([{ t: 'text', v: '<script>x</script>' }]);
  });
  it('produces plain text', () => {
    expect(blocksToPlain(markdownToBlocks('## T\n\n**b** and *i*\n\n- a\n- b'))).toBe('T\n\nb and i\n\n- a\n- b');
  });
  it('handles empty input', () => {
    expect(markdownToBlocks('')).toEqual([]);
  });
});
