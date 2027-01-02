import { chordTones, tensionSuffix, type ChordTone } from '../theory/chords';
import { noteName, noteNameAcc, type Notation } from '../theory/notes';
import { styleRoman, symFor, type ChordStyle } from '../theory/symbols';
import type { ChordItem, Drawn, Voiced } from './items';
import { TEN_SLOT } from './pool';

/** How the reader wants chords written. */
export interface LabelSettings {
  notation: Notation;
  chordStyle: ChordStyle;
  doubleAcc: boolean;
  funcMode: 'off' | 'basic' | 'full';
}

function withTensions(base: string, typeId: string, x: { tensions?: Voiced['tensions'] }): string {
  return x.tensions && x.tensions.length ? base + tensionSuffix(typeId, x.tensions) : base;
}

// One chord as text: note, symbol, and any tensions in parentheses
function typedChordText(c: ChordItem, s: LabelSettings): string {
  return withTensions(noteName(c.root, s.notation) + symFor(c.type.id, s.chordStyle), c.type.id, c);
}
const rootText = (x: Voiced, s: LabelSettings) => x.name ?? noteNameAcc(x.root, x.acc, s.notation);

function voicedText(x: Voiced, s: LabelSettings): string {
  return withTensions(rootText(x, s) + symFor(x.typeId, s.chordStyle), x.typeId, x);
}

/** The chord line for anything but a scale. */
export function chordText(c: Exclude<Drawn, { kind: 'scale' }>, s: LabelSettings): string {
  if (c.kind === 'pair')     return `${voicedText(c.a, s)} – ${voicedText(c.b, s)}`;
  if (c.kind === 'keychord') return voicedText(c, s);
  return typedChordText(c, s);
}

/** Which reading of the roman numeral the reader asked for. */
export function romanText(c: Drawn, s: LabelSettings): string {
  if (c.kind !== 'pair' && c.kind !== 'keychord') return '';
  const r = c.romans[c.romanIdx];
  if (!r) return '';
  const text = styleRoman(s.funcMode === 'basic' ? r.basic : r.full, s.chordStyle);
  if (!text.includes(TEN_SLOT)) return text;
  // One slot per half that can carry tensions, in the order they were written
  const fills = (c.kind === 'pair' ? [c.a, c.b] : [c])
    .filter(x => x.pool.length)
    .map(x => x.tensions && x.tensions.length ? tensionSuffix(x.typeId, x.tensions) : '');
  let i = 0;
  return text.replaceAll(TEN_SLOT, () => fills[i++] || '');
}

// Even where a chord's tones drop to plain names, the root keeps the one the
// chord is shown under: C♭7 never starts on B.
function voicedTones(x: Voiced, s: LabelSettings): ChordTone[] {
  const tones = chordTones(x.typeId, x.root, rootText(x, s), x.tensions, s);
  return x.name ? tones.map((n, i) => i ? n : { ...n, note: x.name! }) : tones;
}

/** The tones of what is on screen, one group per chord. */
export function toneGroups(c: Drawn, s: LabelSettings): ChordTone[][] {
  if (c.kind === 'chord')    return [chordTones(c.type.id, c.root, noteName(c.root, s.notation), c.tensions, s)];
  if (c.kind === 'keychord') return [voicedTones(c, s)];
  if (c.kind === 'pair')     return [voicedTones(c.a, s), voicedTones(c.b, s)];
  return [];
}
