import { expect, test } from 'vitest';
import { parse, serialize, storageKey, type SavedSettings } from '../src/storage/settings';
import { settings } from './helpers';

const full = (): SavedSettings => ({
  ...settings({ activeRoots: new Set([0, 5]), voicing: new Set(['sev', 'ten']) }),
  lang: 'ko', timeMode: 'metro', interval: 7.5, bpm: 132, beats: 3, click: false, silentPlay: true,
  tensionProb: 75, showChordNotes: true, showDegrees: false, showNotes: true, showNext: true,
  progHideNames: true,
});

test('settings come back as they were saved', () => {
  expect(parse(serialize(full()))).toEqual(full());
});

test('where the run stands is not saved', () => {
  const s = { ...full(), running: true, hist: [1], pool: [1] };
  expect(Object.keys(JSON.parse(serialize(s)))).not.toEqual(expect.arrayContaining(['running']));
  expect(serialize(s)).toBe(serialize(full()));
});

test('an empty selection is kept as a choice', () => {
  expect(parse(serialize({ ...full(), activeRoots: new Set() })).activeRoots).toEqual(new Set());
});

test('a value that makes no sense is dropped, and only that one', () => {
  const raw = JSON.parse(serialize(full()));
  const got = parse(JSON.stringify({
    ...raw, bpm: 9000, lang: 'fr', voicing: ['ten'], minorFlavors: [],
    progId: 'gone', progRoot: 12, progRounds: 3,
    activeTypes: ['maj', 'gone'], activeScales: ['gone'], keySel: { major: {} },
  }));
  for (const k of ['bpm', 'lang', 'voicing', 'minorFlavors', 'activeScales', 'keySel',
                   'progId', 'progRoot', 'progRounds']) {
    expect(got).not.toHaveProperty(k);
  }
  expect(got.activeTypes).toEqual(new Set(['maj']));
  expect(got.interval).toBe(7.5);
});

test('nothing stored, or nonsense, means the defaults', () => {
  for (const text of [null, '', '{', '[]', 'null', '3']) expect(parse(text)).toEqual({});
});

test('the preview keeps its settings apart', () => {
  expect(storageKey('/random-chords/')).toBe('random-chords:settings');
  expect(storageKey('/random-chords/preview/')).toBe('random-chords:settings:preview');
});
