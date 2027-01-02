import { tensionCombos, type TensionChoice } from '../theory/chords';
import type { Notation } from '../theory/notes';
import {
  PROGRESSION_BY_ID, keyNotation, rootName, type Progression, type ProgressionChord,
} from '../theory/progressions';
import { resolve, type DrawContext, type Rng } from './draw';
import type { Drawn, KeyChordItem } from './items';
import { TEN_SLOT } from './pool';

/** Where the key goes once a progression has been round its set number of times. */
export type KeyMove = 'same' | 'fourths' | 'semitone' | 'random';
export type ProgressionVoicing = 'tri' | 'sev' | 'ten';

export interface ProgressionSettings extends TensionChoice {
  progId: string;
  progRoot: number;
  progMove: KeyMove;
  progRounds: number;
  progVoicing: ProgressionVoicing;
}

/** Once through the progression, in one key. */
export interface Pass {
  root: number;
  notation: Notation;
  round: number;      // how many times this key has already been round
  nextRoot: number;   // settled up front, so the reader can be told
}

/** Where a chord stands: its place in the progression and in its bar. */
export interface Place {
  step: number;
  bar: number;
  half: 0 | 1 | 2;    // the whole bar, or its first or second half
  pass: Pass;
}

export interface ProgressionStep { chord: ProgressionChord; bar: number; half: Place['half'] }

/** The progression's chords in a row, each knowing its bar. */
export function stepsOf(p: Progression): ProgressionStep[] {
  return p.bars.flatMap((chords, bar) => chords.map((chord, i) => ({
    chord, bar, half: (chords.length === 1 ? 0 : i + 1) as Place['half'],
  })));
}

function moveKey(root: number, move: KeyMove, rng: Rng): number {
  if (move === 'fourths')  return (root + 5) % 12;
  if (move === 'semitone') return (root + 1) % 12;
  if (move === 'random')   return (root + 1 + Math.floor(rng() * 11)) % 12;   // never the same key
  return root;
}

function passIn(root: number, p: Progression, s: ProgressionSettings, rng: Rng): Pass {
  return { root, notation: keyNotation(root, p.quality), round: 0, nextRoot: moveKey(root, s.progMove, rng) };
}

function passAfter(pass: Pass, p: Progression, s: ProgressionSettings, rng: Rng): Pass {
  if (pass.nextRoot === pass.root || pass.round + 1 < s.progRounds) {
    return { ...pass, round: pass.round + 1 };
  }
  return passIn(pass.nextRoot, p, s, rng);
}

function itemAt(p: Progression, step: number, pass: Pass, s: ProgressionSettings): KeyChordItem {
  const { chord, bar, half } = stepsOf(p)[step];
  const [typeId, roman] = s.progVoicing === 'tri' ? chord.tri : chord.sev;
  const root = (pass.root + chord.deg) % 12;
  const pool = s.progVoicing === 'ten' ? tensionCombos(typeId, s) : [];
  return {
    kind: 'keychord', uid: `g|${step}|${root}|${typeId}`,
    root, typeId, name: rootName(chord, pass.root, p.quality), pool,
    romans: [{ full: pool.length ? roman + TEN_SLOT : roman, basic: roman }],
    at: { step, bar, half, pass },
  };
}

/** The whole progression in one key, as a chart shows it. */
export function chart(s: ProgressionSettings, pass: Pass): KeyChordItem[] {
  const p = PROGRESSION_BY_ID[s.progId];
  return stepsOf(p).map((_, i) => itemAt(p, i, pass, s));
}

export function firstPass(s: ProgressionSettings, rng: Rng): Pass {
  return passIn(s.progRoot, PROGRESSION_BY_ID[s.progId], s, rng);
}

/** The chord after `prev`, or the first one when nothing has been played. */
export function nextInProgression(
  prev: Drawn | undefined, s: ProgressionSettings, ctx: DrawContext,
): Drawn {
  const p = PROGRESSION_BY_ID[s.progId];
  const at = prev?.kind === 'keychord' ? prev.at : undefined;
  if (!at) return resolve(itemAt(p, 0, firstPass(s, ctx.rng), s), ctx);
  const last = at.step + 1 >= stepsOf(p).length;
  return resolve(last
    ? itemAt(p, 0, passAfter(at.pass, p, s, ctx.rng), s)
    : itemAt(p, at.step + 1, at.pass, s), ctx);
}

/** The beats a chord starts on and gives way at. A bar shared by two splits in
 *  the middle, the first taking the extra beat of an odd one. */
export function beatsOf(half: Place['half'], beats: number): { start: number; end: number } {
  const split = Math.ceil(beats / 2);
  return { start: half === 2 ? split : 0, end: half === 1 ? split : 0 };
}
