import { ALL_TENSIONS, ALL_TYPES } from '../theory/chords';
import { KEY_GROUPS, KEY_TABLES, MINOR_FLAVORS, type Quality, type Voicing } from '../theory/keys';
import { ALL_PROGRESSIONS } from '../theory/progressions';
import { ALL_SCALES } from '../theory/scales';
import type { Lang } from '../i18n/strings';
import type { LevelTarget } from '../engine/levels';

/** What is kept between visits: every choice made in the settings panel. */
export interface SavedSettings extends LevelTarget {
  lang: Lang;
  beats: number;
  click: boolean;
  silentPlay: boolean;
  showNotes: boolean;
  showNext: boolean;
  progHideNames: boolean;
}

// How each setting is checked on the way back in. What is stored may come from
// an older version or have been edited by hand, so a value that no longer makes
// sense is dropped and the default stands in for it.
type Check<T> = (v: unknown) => T | undefined;

const bool: Check<boolean> = v => typeof v === 'boolean' ? v : undefined;

const between = (min: number, max: number): Check<number> => v =>
  typeof v === 'number' && v >= min && v <= max ? v : undefined;

const wholeBetween = (min: number, max: number): Check<number> => v =>
  Number.isInteger(v) ? between(min, max)(v) : undefined;

const oneOf = <T>(...options: T[]): Check<T> => v =>
  options.includes(v as T) ? v as T : undefined;

const setOf = <T>(known: readonly T[], min = 0): Check<Set<T>> => v => {
  if (!Array.isArray(v)) return undefined;
  const kept = new Set(known.filter(k => v.includes(k)));
  // An empty set is a choice only when it was stored empty, not when
  // everything in it has gone unknown
  return kept.size < min || (v.length && !kept.size) ? undefined : kept;
};

const voicing: Check<Set<Voicing>> = v => {
  const s = setOf<Voicing>(['tri', 'sev', 'ten', 'add'], 1)(v);
  return s && s.has('ten') && !s.has('sev') ? undefined : s;   // tensions sit on a 7th
};

const CHECKS: { [K in Exclude<keyof SavedSettings, 'keySel'>]: Check<SavedSettings[K]> } = {
  lang:           oneOf<Lang>('en', 'ko'),
  mode:           oneOf<SavedSettings['mode']>('chord', 'scale', 'prog'),
  chordMode:      oneOf<SavedSettings['chordMode']>('random', 'key'),
  timeMode:       oneOf<SavedSettings['timeMode']>('sec', 'metro'),
  interval:       between(1, 300),
  bpm:            wholeBetween(40, 240),
  beats:          oneOf(2, 3, 4, 6),
  click:          bool,
  silentPlay:     bool,
  notation:       oneOf<SavedSettings['notation']>('sharp', 'flat'),
  chordStyle:     oneOf<SavedSettings['chordStyle']>('std', 'jazz'),
  doubleAcc:      bool,
  funcMode:       oneOf<SavedSettings['funcMode']>('off', 'basic', 'full'),
  showNotes:      bool,
  showNext:       bool,
  showChordNotes: bool,
  showDegrees:    bool,
  activeRoots:    setOf([...Array(12).keys()]),
  activeTypes:    setOf(ALL_TYPES.map(t => t.id)),
  activeTensions: setOf(ALL_TENSIONS.map(t => t.id)),
  tensionProb:    oneOf(25, 50, 75, 100),
  maxTensions:    oneOf(0, 1, 2, 3),
  activeScales:   setOf(ALL_SCALES.map(s => s.id)),
  keyRoot:        wholeBetween(0, 11),
  keyQuality:     oneOf<Quality>('major', 'minor'),
  minorFlavors:   setOf(MINOR_FLAVORS.map(f => f.id), 1),
  voicing,
  pairMode:       oneOf<SavedSettings['pairMode']>('pair', 'separate'),
  progId:         oneOf(...ALL_PROGRESSIONS.map(p => p.id)),
  progRoot:       wholeBetween(0, 11),
  progMove:       oneOf<SavedSettings['progMove']>('same', 'fourths', 'semitone', 'random'),
  progRounds:     oneOf(1, 2, 4),
  progVoicing:    oneOf<SavedSettings['progVoicing']>('tri', 'sev', 'ten'),
  progHideNames:  bool,
};

const QUALITIES: Quality[] = ['major', 'minor'];

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** The settings as text. Sets become lists; anything else in `s` is left out. */
export function serialize(s: SavedSettings): string {
  const pick = Object.fromEntries([...Object.keys(CHECKS), 'keySel']
    .map(k => [k, s[k as keyof SavedSettings]]));
  return JSON.stringify(pick, (_k, v) => v instanceof Set ? [...v] : v);
}

/** Reads settings back, keeping only what still makes sense. */
export function parse(text: string | null): Partial<SavedSettings> {
  let raw: unknown;
  try { raw = JSON.parse(text ?? ''); } catch { return {}; }
  if (!isRecord(raw)) return {};

  const out: Record<string, unknown> = {};
  for (const [k, check] of Object.entries(CHECKS)) {
    const v = (check as Check<unknown>)(raw[k]);
    if (v !== undefined) out[k] = v;
  }

  // The chord functions are all or nothing: a half-read selection would look
  // like a choice nobody made
  const { keySel } = raw;
  if (isRecord(keySel)) {
    const groups = QUALITIES.map(q => [q, KEY_GROUPS.map(g => {
      const byGroup = keySel[q];
      return [g.id, setOf(KEY_TABLES[q][g.id].map(it => it.id))(isRecord(byGroup) ? byGroup[g.id] : undefined)];
    })] as const);
    if (groups.every(([, gs]) => gs.every(([, sel]) => sel))) {
      out.keySel = Object.fromEntries(groups.map(([q, gs]) => [q, Object.fromEntries(gs)]));
    }
  }
  return out as Partial<SavedSettings>;
}

// The preview under /preview/ shares this site's storage. It keeps its own
// copy, so trying out a branch never disturbs the settings of the real app.
export const storageKey = (path: string) =>
  'random-chords:settings' + (/\/preview\//.test(path) ? ':preview' : '');

let lastSaved = '';

// Storage can be refused (private windows, blocked site data). The app then
// works as it always did, just without remembering.
export function loadSettings(): Partial<SavedSettings> {
  try { return parse(localStorage.getItem(storageKey(location.pathname))); } catch { return {}; }
}

export function saveSettings(s: SavedSettings): void {
  const text = serialize(s);
  if (text === lastSaved) return;
  try { localStorage.setItem(storageKey(location.pathname), text); lastSaved = text; } catch { /* see above */ }
}
