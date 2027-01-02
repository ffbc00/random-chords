import { expect, test } from 'vitest';
import { LEVELS, levelMatches, levelValues, type LevelTarget } from '../src/engine/levels';
import { settings } from './helpers';

function at(level: (typeof LEVELS)[number]): LevelTarget {
  const v = levelValues(level);
  return {
    ...settings(), timeMode: 'sec',
    interval: v.interval, bpm: v.bpm, tensionProb: v.tensionProb, maxTensions: v.maxTensions,
    activeRoots: v.roots, activeTypes: v.types, activeTensions: v.tensions, activeScales: v.scales,
    voicing: v.voicing, funcMode: v.funcMode, keySel: v.keySel,
    progVoicing: v.progVoicing,
    showChordNotes: v.notes, showDegrees: v.degrees,
  };
}

test('each level matches its own settings and no other', () => {
  for (const a of LEVELS) for (const b of LEVELS) expect(levelMatches(b, at(a))).toBe(a === b);
});

test('the voicing of a progression counts only while one is being practised', () => {
  const [lv] = LEVELS;
  const other = { ...at(lv), progVoicing: 'ten' as const };
  expect(levelMatches(lv, other)).toBe(true);
  expect(levelMatches(lv, { ...other, mode: 'prog' })).toBe(false);
});

test('a level is judged on the pace of the timing mode in use', () => {
  const [lv] = LEVELS;
  expect(levelMatches(lv, { ...at(lv), bpm: lv.bpm + 1 })).toBe(true);
  expect(levelMatches(lv, { ...at(lv), timeMode: 'metro', bpm: lv.bpm + 1 })).toBe(false);
});
