import { expect, test } from 'vitest';
import { TensionBag } from '../src/engine/draw';
import type { Drawn, KeyChordItem } from '../src/engine/items';
import { chordText, romanText, toneGroups } from '../src/engine/labels';
import { beatsOf, chart, firstPass, nextInProgression, type Place } from '../src/engine/progression';
import { ALL_PROGRESSIONS, PROGRESSION_BY_ID, keyName, readRoman } from '../src/theory/progressions';
import { settings, type Settings } from './helpers';

const LETTERS = 'CDEFGAB';
const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pitch = (note: string) =>
  (PC[note[0]] + (note.match(/♯/g)?.length ?? 0) - (note.match(/♭/g)?.length ?? 0) + 12) % 12;

const draw = (c: KeyChordItem) => ({ ...c, src: c, romanIdx: 0 });
const chartOf = (s: Settings) => chart(s, firstPass(s, () => 0));
const names = (progId: string, progRoot = 0, over: Partial<Settings> = {}) => {
  const s = settings({ progId, progRoot, ...over });
  return chartOf(s).map(c => chordText(draw(c), s)).join(' ');
};
const tri = { progVoicing: 'tri' } as const;

// Written out by hand, so the numerals are held against chords someone would play
test.each([
  ['axis', 0, 'C G Am F'],
  ['sad', 7, 'Em C G D'],
  ['doowop', 10, 'B♭ Gm E♭ F'],
  ['royal', 2, 'G A F♯m Bm'],
  ['canon', 2, 'D A Bm F♯m G D G A'],
  ['251', 1, 'E♭m A♭ D♭ D♭'],
  ['1625', 5, 'F Dm Gm C'],
  ['3625', 3, 'Gm Cm Fm B♭'],
  ['backdoor', 1, 'G♭m C♭ D♭ D♭'],
  ['andalusian', 9, 'Am G F E'],
  ['epic', 3, 'E♭m C♭ G♭ D♭'],
  ['145m', 6, 'F♯m Bm C♯ F♯m'],
])('%s in key %i as triads', (id, root, want) => expect(names(id, root, tri)).toBe(want));

test.each([
  ['251', 0, 'Dm7 G7 CM7 CM7'],
  ['251m', 0, 'Dm7♭5 G7 Cm7 Cm7'],
  ['backdoor', 0, 'Fm7 B♭7 CM7 CM7'],
  ['blues', 7, 'G7 G7 G7 G7 C7 C7 G7 G7 D7 C7 G7 D7'],
  ['jazzblues', 5, 'F7 B♭7 F7 F7 B♭7 Bdim7 F7 D7 Gm7 C7 F7 D7 Gm7 C7'],
  ['minblues', 0, 'Cm7 Cm7 Cm7 Cm7 Fm7 Fm7 Cm7 Cm7 A♭7 G7 Cm7 G7'],
])('%s in key %i as sevenths', (id, root, want) => expect(names(id, root)).toBe(want));

test('every chord sounds and is spelled by its degree in all twelve keys of its mode', () => {
  let checked = 0;
  for (const p of ALL_PROGRESSIONS) for (let root = 0; root < 12; root++) {
    for (const progVoicing of ['tri', 'sev'] as const) {
      const s = settings({ progId: p.id, progRoot: root, progVoicing });
      const flat = p.bars.flat();
      const tonic = keyName(root, p.quality);
      chartOf(s).forEach((c, i) => {
        const where = `${p.id} in ${tonic}: ${c.name}`;
        expect(pitch(c.name!), where).toBe((root + flat[i].deg) % 12);
        expect(c.name![0], where).toBe(LETTERS[(LETTERS.indexOf(tonic[0]) + flat[i].num - 1) % 7]);
        expect(toneGroups(draw(c), s)[0][0].note, where).toBe(c.name);
        expect(toneGroups(draw(c), s)[0].length, where).toBe(progVoicing === 'tri' ? 3 : 4);
        checked++;
      });
    }
  }
  expect(checked).toBe(ALL_PROGRESSIONS.flatMap(p => p.bars.flat()).length * 24);
});

test('numerals are read with their accidentals, qualities and targets', () => {
  expect(readRoman('♭VII7')).toMatchObject({ deg: 10, num: 7, sev: ['dom7', '♭VII7'] });
  expect(readRoman('iiø7')).toMatchObject({ deg: 2, num: 2, tri: ['dim', 'ii°'] });
  expect(readRoman('V7/ii')).toMatchObject({ deg: 9, num: 6, tri: ['maj', 'V/ii'] });
  expect(() => readRoman('H7')).toThrow();
});

const ctx = () => ({ bag: new TensionBag(), tensionProb: 50, rng: () => 0 });
function play(s: Settings, n: number): { root: number; place: Place; func: string }[] {
  const out = [];
  const c = ctx();
  let prev: Drawn | undefined;
  for (let i = 0; i < n; i++) {
    prev = nextInProgression(prev, s, c);
    const place = (prev as KeyChordItem).at!;
    out.push({ root: place.pass.root, place, func: romanText(prev as Exclude<Drawn, { kind: 'scale' }>, s) });
  }
  return out;
}
const keysOf = (s: Settings, passes: number) => {
  const len = PROGRESSION_BY_ID[s.progId].bars.flat().length;
  return play(s, len * passes).filter((_, i) => i % len === 0).map(x => x.root);
};

test('the chords run in order and start over', () => {
  const run = play(settings({ progId: '1625', progMove: 'same' }), 6);
  expect(run.map(x => x.place.step)).toEqual([0, 1, 2, 3, 0, 1]);
});

test('the key moves as asked, after as many rounds as asked', () => {
  expect(keysOf(settings({ progMove: 'same' }), 3)).toEqual([0, 0, 0]);
  expect(keysOf(settings({ progMove: 'fourths' }), 4)).toEqual([0, 5, 10, 3]);
  expect(keysOf(settings({ progMove: 'semitone', progRoot: 11 }), 2)).toEqual([11, 0]);
  expect(keysOf(settings({ progMove: 'fourths', progRounds: 2 }), 5)).toEqual([0, 0, 5, 5, 10]);
});

test('a random move never lands on the same key', () => {
  for (const r of [0, 0.5, 0.999]) {
    const pass = firstPass(settings({ progMove: 'random', progRoot: 4 }), () => r);
    expect(pass.nextRoot).not.toBe(4);
    expect(pass.nextRoot).toBeLessThan(12);
  }
});

test('two chords share the bar they are written in', () => {
  const run = play(settings({ progId: 'jazzblues' }), 14).slice(-4);
  expect(run.map(x => [x.place.bar, x.place.half])).toEqual([[10, 1], [10, 2], [11, 1], [11, 2]]);
  expect(beatsOf(0, 4)).toEqual({ start: 0, end: 0 });
  expect([beatsOf(1, 4), beatsOf(2, 4)]).toEqual([{ start: 0, end: 2 }, { start: 2, end: 0 }]);
  expect([beatsOf(1, 3), beatsOf(2, 3)]).toEqual([{ start: 0, end: 2 }, { start: 2, end: 0 }]);
});
