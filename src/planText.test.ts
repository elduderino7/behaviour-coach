import { describe, expect, it } from 'vitest';
import modules from '../content/modules.json';
import { splitExample } from './planText';

describe('splitExample', () => {
  it('splits off the words the parent can say', () => {
    expect(splitExample("You stop and say: 'Toys are not for throwing. Please pick it up.'")).toEqual({
      lead: 'You stop and say:',
      quote: 'Toys are not for throwing. Please pick it up.',
    });
  });

  it('keeps apostrophes inside the quote', () => {
    expect(splitExample("You say: 'You're putting the red one on top!'").quote).toBe("You're putting the red one on top!");
  });

  it('leaves examples that continue after the quote as one paragraph', () => {
    const text = "You ask: 'Can you show me?' Then you mostly listen.";
    expect(splitExample(text)).toEqual({ lead: text });
  });

  it('never loses text from any module example', () => {
    for (const m of modules.modules) {
      for (const band of Object.values(m.bands)) {
        const { lead, quote } = splitExample(band.example);
        const joined = quote ? `${lead} '${quote}'` : lead;
        expect(joined.replace(/\.$/, '')).toBe(band.example.trim().replace(/\.$/, ''));
      }
    }
  });
});
