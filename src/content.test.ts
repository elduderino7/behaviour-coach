import { describe, expect, it } from 'vitest';
import { experience, fill, modules, ui } from './content';
import { SCREENS } from './navigation';

describe('content', () => {
  it('has a title for every screen in the journey', () => {
    for (const s of SCREENS) expect(ui.screens[s], s).toBeTruthy();
  });

  it('fills placeholders and leaves unknown ones alone', () => {
    expect(fill('When {when}, I practise {x}.', { when: 'after school' })).toBe(
      'When after school, I practise {x}.',
    );
  });

  // Rule 3: medical words only on the Help screen and in the welcome's "what this is not" line.
  it('keeps medical words out of general app text', () => {
    const banned = /\b(adhd|diagnos\w*|symptoms?|treatment|therapy|disorders?)\b/i;
    const { not_this, ...welcome } = experience.welcome;
    const texts = [JSON.stringify(ui), JSON.stringify(welcome)];
    for (const t of texts) expect(t).not.toMatch(banned);
    expect(not_this).toBeTruthy();
  });

  // Fast start: each skill on offer says who it fits, and step 3 can explain it before the time is picked.
  it('has a fit line and a full step-3 preview for every fast-start skill and age band', () => {
    const banned = /\b(adhd|diagnos\w*|symptoms?|treatment|therapy|disorders?)\b/i;
    for (const id of experience.quick_start.pick_strategy.options) {
      const m = modules.modules.find((x) => x.id === id)!;
      expect(m.fit, id).toBeTruthy();
      expect(m.fit).not.toMatch(banned);
      for (const band of ['4-9', '10-16'] as const) {
        const t = m.trial![band];
        for (const key of ['preview', 'why_short', 'when_hint', 'first_time'] as const) {
          expect(t[key], `${id} ${band} ${key}`).toBeTruthy();
          expect(t[key]).not.toMatch(banned);
        }
      }
    }
  });
});

describe('practice times', () => {
  it('run on the next days in a row, weekends included (Tim, 5 Dec 2026)', () => {
    for (const o of experience.quick_start.how.when_options) expect(o.days).toBe('any');
  });

  it('have labels that fit any day of the week', () => {
    for (const o of experience.quick_start.how.when_options) expect(o.label.toLowerCase()).not.toMatch(/school|homework/);
  });
});
