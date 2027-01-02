import { chordText, romanText, toneGroups, type LabelSettings } from '../src/engine/labels';
import type { Drawn, PoolItem, Voiced } from '../src/engine/items';
import { buildPool, outcomesOf, type KeySelection, type PoolSettings } from '../src/engine/pool';
import type { ProgressionSettings } from '../src/engine/progression';
import { ALL_TENSIONS, ALL_TYPES } from '../src/theory/chords';
import { KEY_GROUPS, KEY_TABLES, keyUsesFlats, type Flavor, type Quality, type Voicing } from '../src/theory/keys';
import { noteName } from '../src/theory/notes';
import { ALL_SCALES } from '../src/theory/scales';

export type Settings = PoolSettings & LabelSettings & ProgressionSettings;

const every12 = () => new Set([...Array(12).keys()]);

export function allFunctions(): KeySelection {
  const pick = (q: Quality) => Object.fromEntries(
    KEY_GROUPS.map(g => [g.id, new Set(KEY_TABLES[q][g.id].map(i => i.id))]),
  ) as KeySelection[Quality];
  return { major: pick('major'), minor: pick('minor') };
}

/** Everything switched on, so a pool holds all it ever can. */
export function settings(over: Partial<Settings> = {}): Settings {
  return {
    mode: 'chord', chordMode: 'random',
    activeRoots: every12(),
    activeTypes: new Set(ALL_TYPES.map(t => t.id)),
    activeTensions: new Set(ALL_TENSIONS.map(t => t.id)), maxTensions: 0,
    activeScales: new Set(ALL_SCALES.map(s => s.id)),
    keyRoot: 0, keyQuality: 'major', minorFlavors: new Set(['harmonic']),
    keySel: allFunctions(), voicing: new Set(['sev']), pairMode: 'pair',
    notation: 'sharp', chordStyle: 'std', doubleAcc: false, funcMode: 'full',
    progId: '251', progRoot: 0, progMove: 'fourths', progRounds: 1, progVoicing: 'sev',
    ...over,
  };
}

/** The settings behind a fixture's name, such as `key minor 9 pair sev+ten natural`. */
export function settingsFor(name: string): Settings {
  const [kind, ...a] = name.split(' ');
  if (kind === 'scale') return settings({ mode: 'scale', notation: a[0] as Settings['notation'] });
  if (kind === 'random') {
    const max = a[2].startsWith('max') ? Number(a[2].slice(3)) : 0;
    return settings({
      notation: a[0] as Settings['notation'], doubleAcc: a[1] === 'true', maxTensions: max,
      ...(max ? { activeTensions: new Set(['b9', 'n9', 's9', 'n11', 'n13']) } : {}),
    });
  }
  const quality = a[0] as Quality, root = Number(a[1]);
  return settings({
    chordMode: 'key', keyQuality: quality, keyRoot: root,
    notation: keyUsesFlats(root, quality) ? 'flat' : 'sharp',
    activeTensions: new Set(['n9', 'b13']),
    pairMode: a[2] as Settings['pairMode'],
    voicing: new Set(a[3].split('+') as Voicing[]),
    minorFlavors: new Set(a[4].split('+') as Flavor[]),
  });
}

const last = (x: { pool: Voiced['pool'] }) => x.pool[x.pool.length - 1] ?? [];
const combos = (x: { pool: Voiced['pool'] }) => x.pool.map(c => c.map(v => v.id).join('+')).join(',');

/** One pool entry on one line: every way it can be written, and what it is made of. */
function describe(c: PoolItem, s: Settings): string {
  if (c.kind === 'scale') return `${c.uid} ; ${noteName(c.root, s.notation)} ${c.scale.name}`;
  const jazz: Settings = { ...s, chordStyle: 'jazz' };
  const drawn = (c.kind === 'pair'
    ? { ...c, src: c, romanIdx: 0, a: { ...c.a, tensions: last(c.a) }, b: { ...c.b, tensions: last(c.b) } }
    : { ...c, src: c, romanIdx: 0, tensions: last(c) }) as Exclude<Drawn, { kind: 'scale' }>;
  const parts  = c.kind === 'pair' ? [c.a, c.b] : [c];
  const romans = c.kind === 'chord' ? [] : c.romans.flatMap((_, i) => {
    const d = { ...drawn, romanIdx: i } as Drawn;
    return [romanText(d, s), romanText(d, jazz), romanText(d, { ...s, funcMode: 'basic' })];
  });
  return [
    c.uid, chordText(drawn, s), chordText(drawn, jazz),
    toneGroups(drawn, s).map(g => g.map(t => `${t.note}=${t.deg}`).join(' ')).join(' / '),
    parts.map(combos).join(' / '), romans.join(' | '), outcomesOf(parts[0], 50),
  ].join(' ; ');
}

export const describePool = (s: Settings) => buildPool(s).map(c => describe(c, s));
