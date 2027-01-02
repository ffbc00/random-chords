import type { Drawn, PoolItem } from '../../engine/items';
import { loadSettings, type SavedSettings } from '../../storage/settings';
import { CATEGORIES } from '../../theory/chords';
import { KEY_GROUPS, KEY_TABLES, type KeyGroupId, type Quality } from '../../theory/keys';
import { SCALE_CATEGORIES } from '../../theory/scales';

/** The practice screen's settings and where the run stands. */
export interface State extends SavedSettings {
  running: boolean;
  timeLeft: number;
  beat: number;
  fresh: boolean;
  schedBeat: number;
  nextTime: number;
  beatQ: { beat: number; time: number }[];
  raf: number;
  tick: number;

  pool: PoolItem[];
  hist: Drawn[];
  idx: number;
  current: Drawn | null;
  next: Drawn | null;
}

// Every group empty but the diatonic one, which starts full
function diatonicOnly(quality: Quality): Record<KeyGroupId, Set<string>> {
  return Object.fromEntries(KEY_GROUPS.map(g => [
    g.id,
    new Set(g.id === 'diatonic' ? KEY_TABLES[quality].diatonic.map(i => i.id) : []),
  ])) as Record<KeyGroupId, Set<string>>;
}

export const S: State = {
  lang:        (navigator.language || 'en').startsWith('ko') ? 'ko' : 'en',
  running:     false,
  interval:    5,
  timeLeft:    5,
  notation:    'sharp',
  mode:        'chord',   // 'chord' | 'scale'
  activeRoots: new Set([...Array(12).keys()]),
  activeTypes: new Set(
    CATEGORIES
      .filter(c => c.id === 'triad' || c.id === 'seventh')
      .flatMap(c => c.types!.map(t => t.id))
  ),
  activeTensions: new Set(),   // tensions are opt-in
  tensionProb:  50,   // % of the 7ths that take tensions
  maxTensions:   0,   // most tensions on one chord; 0 is no cap
  activeScales: new Set(
    SCALE_CATEGORIES.find(c => c.id === 'basic')!.scales.map(s => s.id)
  ),
  showNotes:   false,   // scale mode
  showChordNotes: false,
  showDegrees:    false,
  doubleAcc:      false,   // spell D♭dim7 as D♭ F♭ A♭♭ C♭♭
  pool:        [],
  chordStyle: 'std',   // 'std' | 'jazz' — how chord qualities are written
  timeMode:   'sec',   // 'sec' | 'metro'
  bpm:          100,
  beats:          4,   // per bar
  click:       true,
  silentPlay:  true,   // iOS: sound through the silent switch (see applyAudioSession)
  beat:          -1,   // beat lit right now; -1 before the first one sounds
  fresh:       true,   // the chord up has yet to hear its first beat
  schedBeat:      0,   // next beat index the scheduler will place
  nextTime:       0,   // audio-clock time of that beat
  beatQ:         [],   // beats scheduled for sound, not yet reached on screen
  raf:            0,

  hist:          [],   // what has already been shown, oldest first
  idx:           -1,   // where in hist the chord on screen sits
  current:     null,   // === hist[idx], kept here so renderers can read one field
  next:        null,   // drawn ahead of hist so it can be previewed
  showNext:    false,
  tick:           0,

  // ── Progressions ──
  progId:       '251',
  progRoot:         0,
  progMove:   'fourths',   // where the key goes after progRounds
  progRounds:       1,
  progVoicing:  'sev',     // 'tri' | 'sev' | 'ten'
  progHideNames: false,    // numerals only while playing

  // ── Key Practice ──
  chordMode:    'random',   // 'random' | 'key'
  keyRoot:      0,
  keyQuality:   'major',    // 'major' | 'minor'
  minorFlavors: new Set(['harmonic']),
  // Per-quality selection: { major: {groupId: Set}, minor: {...} }
  keySel:       { major: diatonicOnly('major'), minor: diatonicOnly('minor') },
  // Per group: a non-empty subset of {'tri','sev'}
  voicing:     new Set(['sev']),
  pairMode:     'pair',     // 'pair' | 'separate'
  funcMode:     'full',   // 'off' | 'basic' | 'full'
};

// What the reader chose last time goes over the defaults
Object.assign(S, loadSettings());
S.timeLeft = S.interval;
