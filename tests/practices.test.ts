import { expect, test } from 'vitest';
import { PRACTICES, currentPractice, summary } from '../src/features/practice/practices';
import { S } from '../src/features/practice/state';

// The home screen and the menu read the practice from the saved settings, so
// whatever can be saved has to lead to exactly one of them
test('each practice is the one its own settings lead to', () => {
  for (const p of PRACTICES) {
    Object.assign(S, p.sets);
    expect(currentPractice()).toBe(p);
  }
  Object.assign(S, { mode: 'scale', chordMode: 'key' });
  expect(currentPractice().id).toBe('scale');
});

test('a card tells its own practice, whichever is up', () => {
  Object.assign(S, { lang: 'ko', keyRoot: 3, keyQuality: 'major', notation: 'sharp', mode: 'scale' });
  const line = Object.fromEntries(PRACTICES.map(p => [p.id, summary(p)]));
  expect(line.function).toBe('E♭ 장조 · 코드 7개');
  expect(line.type).toMatch(/^코드 \d+개$/);
  expect(line.scale).toMatch(/^스케일 \d+개$/);
  S.lang = 'en';
  expect(summary(PRACTICES[1])).toBe('E♭ major · 7 chords');
});
