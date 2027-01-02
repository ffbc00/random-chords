import { ALL_TYPES, tensionCombos, type Tension } from '../theory/chords';
import {
  KEY_GROUPS, isPairDef, itemsFor,
  type Flavor, type KeyGroupId, type Quality, type Voicing,
} from '../theory/keys';
import { ALL_SCALES } from '../theory/scales';
import type { KeyChordItem, PairItem, PoolItem, Voiced } from './items';

export type KeySelection = Record<Quality, Record<KeyGroupId, Set<string>>>;

/** Everything that decides what can come up. A progression is laid out by
 *  engine/progression instead; its mode has no pool. */
export interface PoolSettings {
  mode: 'chord' | 'scale' | 'prog';
  chordMode: 'random' | 'key';
  activeRoots: Set<number>;
  activeTypes: Set<string>;
  activeTensions: Set<string>;
  maxTensions: number;
  activeScales: Set<string>;
  keyRoot: number;
  keyQuality: Quality;
  minorFlavors: Set<Flavor>;
  keySel: KeySelection;
  voicing: Set<Voicing>;
  pairMode: 'pair' | 'separate';
}

type KeyChordEntry = Omit<KeyChordItem, 'uid' | 'romans'>;
type PairEntry     = Omit<PairItem, 'uid' | 'romans'>;

interface Form {
  typeId: string;
  from: 'tri' | 'sev' | 'add';
  pool: Tension[][];
  suffix?: string;
}

// Which pool are we building? 'scale' | 'key' | 'random'
export function activeMode(s: PoolSettings): 'scale' | 'key' | 'random' {
  if (s.mode === 'scale') return 'scale';
  return s.chordMode === 'key' ? 'key' : 'random';
}

// The added-tone shapes a triad can take: [type id, roman suffix]
const ADDED_FORMS: Record<string, [string, string][]> = {
  maj: [['6', '6'], ['add9', 'add9'], ['69', '6/9']],
  min: [['m6', '6'], ['madd9', 'add9'], ['m69', '6/9']],
};

// Every shape one entry can take under the current voicing. Tensions ride on
// the 7th; added tones drop the 7th, so a dominant would stop being one.
function voicingForms(
  triType: string | null, sevType: string | null, s: PoolSettings,
): Form[] {
  const forms: Form[] = [];
  if (s.voicing.has('tri') && triType) forms.push({ typeId: triType, from: 'tri', pool: [] });
  // Tensions sit on top of a 7th, so they need one. The Tensions chip colours
  // the 7th form rather than adding a form of its own, and one entry covers
  // the plain chord together with every tensioned reading of it.
  if (s.voicing.has('sev') && sevType) {
    forms.push({
      typeId: sevType, from: 'sev',
      pool: s.voicing.has('ten') ? tensionCombos(sevType, s) : [],
    });
  }
  if (s.voicing.has('add') && triType && ADDED_FORMS[triType] && sevType !== 'dom7') {
    for (const [tid, suffix] of ADDED_FORMS[triType]) {
      forms.push({ typeId: tid, from: 'add', suffix, pool: [] });
    }
  }
  return forms;
}

// Which tensions land is decided at the draw, so a roman numeral written while
// the pool is built leaves this mark where they belong and romanText fills it in.
export const TEN_SLOT = '\uE000';

// A form's roman numeral. `full` spells the tensions out the way a Berklee
// worksheet does — IM7(9); the plain reading keeps only what the chord does in
// the key, since tensions colour a function without changing it.
function formRoman(
  form: Form, romanTri = '', romanSev = '', full: boolean,
): string {
  if (form.from === 'tri') return romanTri;
  if (form.from === 'add') return romanTri + (form.suffix || '');
  if (full && form.pool.length) return romanSev + TEN_SLOT;
  return romanSev;
}

// A form's identity in the pool. Tensions are left out of it on purpose: the
// plain 7th and its tensioned readings are one entry, not several.
function formKey(form: Form): string {
  return form.typeId;
}

// Splits 'ii7–V7 / V' into its three pieces
function splitPairRoman(roman: string) {
  const [both, target] = roman.split(' / ');
  const [r1, r2] = both.split('\u2013');
  return { r1, r2, target };
}

// The same chord can serve two functions in one key — Am7 is both vi7 and the
// ii7 of V. Those are one chord to play, not two, so the pool holds it once and
// collects the readings; the draw picks which one to show. Entries that agree
// on both chord and reading (the V of a related II–V is its secondary dominant)
// collapse to nothing extra.
export function buildKeyPool(s: PoolSettings): PoolItem[] {
  const byChord = new Map<string, KeyChordItem | PairItem>();

  function add(id: string, entry: KeyChordEntry | PairEntry, roman: string, romanBasic: string) {
    let item = byChord.get(id);
    if (!item) {
      item = { uid: id, romans: [], ...entry };
      byChord.set(id, item);
    }
    if (!item.romans.some(r => r.full === roman)) {
      item.romans.push({ full: roman, basic: romanBasic });
    }
  }

  for (const g of KEY_GROUPS) {
    const sel = s.keySel[s.keyQuality][g.id];

    for (const it of itemsFor(g.id, s)) {
      if (!sel.has(it.id)) continue;

      if (isPairDef(it)) {
        const { r1, r2, target } = splitPairRoman(it.romanSev);
        const triRoman = splitPairRoman(it.romanTri);
        const ra = (s.keyRoot + it.a.deg) % 12;
        const rb = (s.keyRoot + it.b.deg) % 12;

        // Both halves carry their own shape, so the pair is every combination
        const formsA = voicingForms(it.a.tri, it.a.sev, s);
        const formsB = voicingForms(it.b.tri, it.b.sev, s);
        for (const fa of formsA) {
          for (const fb of formsB) {
            const idA = `${ra}|${formKey(fa)}`;
            const idB = `${rb}|${formKey(fb)}`;
            const [fa1, fb1] = [formRoman(fa, triRoman.r1, r1, true),
                                formRoman(fb, triRoman.r2, r2, true)];
            const [fa0, fb0] = [formRoman(fa, triRoman.r1, r1, false),
                                formRoman(fb, triRoman.r2, r2, false)];
            if (s.pairMode === 'pair') {
              add(`p|${idA}|${idB}`, {
                kind: 'pair',
                a: { root: ra, typeId: fa.typeId, pool: fa.pool },
                b: { root: rb, typeId: fb.typeId, pool: fb.pool },
              }, `${fa1}/${target} – ${fb1}/${target}`,
                 `${fa0}/${target} – ${fb0}/${target}`);
            } else {
              add(idA, { kind:'keychord', root: ra, typeId: fa.typeId,
                         acc: null, pool: fa.pool }, `${fa1}/${target}`, `${fa0}/${target}`);
              add(idB, { kind:'keychord', root: rb, typeId: fb.typeId,
                         acc: null, pool: fb.pool }, `${fb1}/${target}`, `${fb0}/${target}`);
            }
          }
        }
      } else {
        const root = (s.keyRoot + it.deg) % 12;
        for (const f of voicingForms(it.tri && it.tri[0], it.sev && it.sev[0], s)) {
          add(`${root}|${formKey(f)}`, {
            kind: 'keychord',
            root,
            typeId: f.typeId,
            acc: it.acc || null,
            pool: f.pool,
          },
          formRoman(f, it.tri?.[1], it.sev?.[1], true),
          formRoman(f, it.tri?.[1], it.sev?.[1], false));
        }
      }
    }
  }
  return [...byChord.values()];
}

export function buildPool(s: PoolSettings): PoolItem[] {
  if (s.mode === 'prog') return [];
  const m = activeMode(s);
  if (m === 'key') {
    return buildKeyPool(s);
  } else if (m === 'scale') {
    const pool: PoolItem[] = [];
    for (const root of s.activeRoots) {
      for (const scale of ALL_SCALES) {
        if (s.activeScales.has(scale.id)) {
          pool.push({ kind:'scale', root, scale, uid:`s|${root}|${scale.id}` });
        }
      }
    }
    return pool;
  } else {
    const pool: PoolItem[] = [];
    for (const root of s.activeRoots) {
      for (const type of ALL_TYPES) {
        if (!s.activeTypes.has(type.id)) continue;
        // One entry per chord; the tensions the active chips allow ride along
        // as possibilities and the draw decides whether any of them land.
        pool.push({
          kind:'chord', root, type, uid:`r|${root}|${type.id}`,
          pool: tensionCombos(type.id, s),
        });
      }
    }
    return pool;
  }
}

// A 7th that can pick up tensions stands for a family of chords, so the badge
// counts what can come out rather than how many entries the pool holds.
export function outcomesOf(x: Pick<Voiced, 'pool'>, tensionProb: number): number {
  const n = x.pool.length;
  if (!n) return 1;
  return tensionProb >= 100 ? n : n + 1;   // the plain 7th drops out at 100%
}

export function poolCount(pool: PoolItem[], tensionProb: number): number {
  return pool.reduce((n, c) => {
    if (c.kind === 'scale') return n + 1;
    if (c.kind === 'pair') return n + outcomesOf(c.a, tensionProb) * outcomesOf(c.b, tensionProb);
    return n + outcomesOf(c, tensionProb);
  }, 0);
}
