import type { ChordType, Tension } from '../theory/chords';
import type { Notation } from '../theory/notes';
import type { Scale } from '../theory/scales';
import type { Place } from './progression';

/** How a chord reads in the key: with its tensions, and without. */
export interface RomanReading { full: string; basic: string }

/** A chord that may pick up tensions; `pool` lists the combinations allowed. */
export interface Voiced {
  root: number;
  typeId: string;
  pool: Tension[][];
  tensions?: Tension[];   // what landed, once drawn
  acc?: Notation | null;
  name?: string;          // the root's name, when its place in the key fixes it
}

export interface ChordItem {
  kind: 'chord'; uid: string;
  root: number; type: ChordType;
  pool: Tension[][]; tensions?: Tension[];
}
export interface KeyChordItem extends Voiced {
  kind: 'keychord'; uid: string;
  romans: RomanReading[];
  at?: Place;             // set when it belongs to a progression
}
export interface PairItem { kind: 'pair'; uid: string; a: Voiced; b: Voiced; romans: RomanReading[] }
export interface ScaleItem { kind: 'scale'; uid: string; root: number; scale: Scale }

export type PoolItem = ChordItem | KeyChordItem | PairItem | ScaleItem;

/** A pool item as it came out this time: reading picked, tensions decided. */
export type Drawn = PoolItem & { src: PoolItem; romanIdx: number };
