import { ALL_TYPES } from '../theory/chords';
import { KEY_GROUPS, KEY_TABLES, type KeyGroupId, type Voicing } from '../theory/keys';
import { SCALE_CATEGORIES } from '../theory/scales';
import type { LabelSettings } from './labels';
import type { KeySelection, PoolSettings } from './pool';
import type { ProgressionSettings, ProgressionVoicing } from './progression';

interface Level {
  id: string; name: string; ko: string;
  interval: number; bpm: number;
  roots: number[] | '*';
  types: string[] | '*';
  tensions: string[];
  scaleCats: string[] | '*';
  keyGroups: KeyGroupId[] | '*';
  voicing: Voicing[];
  funcMode: LabelSettings['funcMode'];
  notes: boolean; degrees: boolean;
}

/** The settings a level reads and writes. */
export interface LevelTarget extends PoolSettings, LabelSettings, ProgressionSettings {
  timeMode: 'sec' | 'metro';
  interval: number;
  bpm: number;
  tensionProb: number;
  showChordNotes: boolean;
  showDegrees: boolean;
}

// Level presets configure both practice modes at once. They are a starting
// point, not a mode — pressing one loads its settings and nothing stays
// selected, so the reader is free to adjust from there. '*' means everything.
// Language and notation are personal, and the key is what you want to drill
// rather than how hard it is, so no level touches those.
export const LEVELS: Level[] = [
  { id:'starter',  name:'Intro',        ko:'입문',
    interval:8, bpm:50,  roots:[0,2,4,5,7,9,11],
    types:['maj','min'], tensions:[], scaleCats:['basic'],
    keyGroups:['diatonic'], voicing:['tri'],
    funcMode:'full',  notes:true,  degrees:true  },

  { id:'beginner', name:'Beginner',     ko:'초급',
    interval:6, bpm:60,  roots:'*',
    types:['maj','min','aug','dim','sus4'], tensions:[], scaleCats:['basic'],
    keyGroups:['diatonic'], voicing:['sev'],
    funcMode:'full',  notes:true,  degrees:false },

  { id:'inter',    name:'Intermediate', ko:'중급',
    interval:4, bpm:80,  roots:'*',
    types:['maj','min','aug','dim','sus4','maj7','min7','dom7','hdim7'],
    tensions:[], scaleCats:['basic','modes'],
    keyGroups:['diatonic','secondary','related'], voicing:['sev'],
    funcMode:'basic', notes:false, degrees:false },

  { id:'advanced', name:'Advanced',     ko:'고급',
    interval:3, bpm:100, roots:'*',
    types:'*', tensions:['n9'], scaleCats:'*',
    keyGroups:'*', voicing:['sev','ten'],
    funcMode:'off',   notes:false, degrees:false },
];

const sameSet = <T>(a: Set<T>, b: Set<T>) => a.size === b.size && [...a].every(x => b.has(x));

// A level spelled out as concrete values. Both applying and matching read it,
// so the two can never drift apart.
export function levelValues(lv: Level) {
  const progVoicing: ProgressionVoicing =
    lv.voicing.includes('ten') ? 'ten' : lv.voicing.includes('sev') ? 'sev' : 'tri';
  const every12 = [...Array(12).keys()];
  const keySel  = { major: {}, minor: {} } as KeySelection;
  // Both qualities get the same groups, so switching major/minor stays on level
  for (const q of ['major', 'minor'] as const) {
    for (const g of KEY_GROUPS) {
      const on = lv.keyGroups === '*' || lv.keyGroups.includes(g.id);
      keySel[q][g.id] = new Set(on ? KEY_TABLES[q][g.id].map(it => it.id) : []);
    }
  }
  return {
    interval: lv.interval,
    bpm:      lv.bpm,
    roots:    new Set(lv.roots === '*' ? every12 : lv.roots),
    types:    new Set(lv.types === '*' ? ALL_TYPES.map(ty => ty.id) : lv.types),
    tensions: new Set(lv.tensions),
    scales:   new Set(SCALE_CATEGORIES
                .filter(c => lv.scaleCats === '*' || lv.scaleCats.includes(c.id))
                .flatMap(c => c.scales.map(sc => sc.id))),
    voicing:  new Set(lv.voicing),
    // No level sets these; they are taste, so a level means the defaults
    tensionProb: 50,
    maxTensions: 0,
    funcMode: lv.funcMode,
    notes:    lv.notes,
    degrees:  lv.degrees,
    keySel,
    progVoicing,
  };
}

// A level chip stays lit only while the settings still equal it, so changing
// anything clears it by itself — no "you are in intermediate mode" to go stale.
export function levelMatches(lv: Level, s: LevelTarget): boolean {
  const v = levelValues(lv);
  // Each mode is matched on its own pace — the countdown on its interval, the
  // metronome on its tempo. The metre belongs to the piece, not the level.
  if (s.timeMode === 'sec'   && s.interval !== v.interval) return false;
  if (s.timeMode === 'metro' && s.bpm      !== v.bpm)      return false;
  if (s.funcMode !== v.funcMode) return false;
  if (s.showChordNotes !== v.notes || s.showDegrees !== v.degrees) return false;
  if (s.mode === 'prog' && s.progVoicing !== v.progVoicing) return false;
  if (!sameSet(s.activeRoots, v.roots)) return false;
  if (!sameSet(s.activeTypes, v.types)) return false;
  if (!sameSet(s.activeTensions, v.tensions)) return false;
  if (!sameSet(s.activeScales, v.scales)) return false;
  if (!sameSet(s.voicing, v.voicing)) return false;
  if (s.tensionProb !== v.tensionProb || s.maxTensions !== v.maxTensions) return false;
  for (const q of ['major', 'minor'] as const) {
    for (const g of KEY_GROUPS) {
      if (!sameSet(s.keySel[q][g.id], v.keySel[q][g.id])) return false;
    }
  }
  return true;
}
