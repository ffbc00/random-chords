import { SHARP, FLAT, spellTone, type Notation } from './notes';
import { keyUsesFlats, type Quality } from './keys';

/** One chord of a progression, as it stands in the key. */
export interface ProgressionChord {
  /** Semitones above the tonic, and the scale degree that names the letter. */
  deg: number;
  num: number;
  tri: [typeId: string, roman: string];
  sev: [typeId: string, roman: string];
}
export interface Progression {
  id: string; name: string; ko: string;
  quality: Quality;
  /** One entry per bar; two chords in a bar share it. */
  bars: ProgressionChord[][];
}
export interface ProgressionCategory {
  id: string; name: string; ko: string;
  items: Progression[];
}

const NUMERALS = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii'];
const DEGREE_SEMIS = [0, 2, 4, 5, 7, 9, 11];   // the major scale, as every numeral here reads

// What follows a numeral fixes the chord; its case tells major from minor
const QUALITIES: Record<string, { tri: string; sev: string; triMark: string }> = {
  'M7':   { tri: 'maj', sev: 'maj7',  triMark: ''  },
  '7':    { tri: 'maj', sev: 'dom7',  triMark: ''  },
  'm7':   { tri: 'min', sev: 'min7',  triMark: ''  },
  'ø7':   { tri: 'dim', sev: 'hdim7', triMark: '°' },
  '°7':   { tri: 'dim', sev: 'dim7',  triMark: '°' },
};

// 'ii7', '♭VIIM7' and 'V7/ii' spelled out. The numeral is the 7th chord's; the
// triad's follows from it.
export function readRoman(roman: string): ProgressionChord {
  const m = /^([♭♯]?)([ivIV]+)(M7|7|ø7|°7)(?:\/([ivIV]+))?$/.exec(roman);
  const at = m ? NUMERALS.indexOf(m[2].toLowerCase()) : -1;
  if (!m || at < 0) throw new Error(`not a roman numeral: ${roman}`);
  const [, acc, numeral, suffix, target] = m;
  const minor = numeral === numeral.toLowerCase();
  const q = QUALITIES[minor && suffix === '7' ? 'm7' : suffix];

  let deg = DEGREE_SEMIS[at] + (acc === '♭' ? -1 : acc === '♯' ? 1 : 0);
  let num = at;
  if (target) {                       // counted from the chord it leads to
    const t = NUMERALS.indexOf(target.toLowerCase());
    deg += DEGREE_SEMIS[t];
    num += t;
  }
  const over = target ? '/' + target : '';
  return {
    deg: (deg + 12) % 12, num: num % 7 + 1,
    tri: [q.tri, acc + numeral + q.triMark + over],
    sev: [q.sev, roman],
  };
}

const prog = (id: string, name: string, ko: string, quality: Quality, chart: string): Progression => ({
  id, name, ko, quality,
  bars: chart.split('|').map(bar => bar.trim().split(/\s+/).map(readRoman)),
});

// Staples every method book covers, picked by hand rather than counted out of a
// song corpus. In a minor key the numerals read against the parallel major, as
// they do everywhere else in the app.
export const PROGRESSION_CATEGORIES: ProgressionCategory[] = [
  { id: 'pop', name: 'Pop', ko: '팝', items: [
    prog('axis',    'I–V–vi–IV',   'I–V–vi–IV',   'major', 'IM7 | V7 | vi7 | IVM7'),
    prog('sad',     'vi–IV–I–V',   'vi–IV–I–V',   'major', 'vi7 | IVM7 | IM7 | V7'),
    prog('doowop',  'I–vi–IV–V',   'I–vi–IV–V',   'major', 'IM7 | vi7 | IVM7 | V7'),
    prog('royal',   'IV–V–iii–vi', 'IV–V–iii–vi', 'major', 'IVM7 | V7 | iii7 | vi7'),
    prog('canon',   'Canon',       '캐논',        'major', 'IM7 | V7 | vi7 | iii7 | IVM7 | IM7 | IVM7 | V7'),
  ] },
  { id: 'jazz', name: 'Jazz', ko: '재즈', items: [
    prog('251',      'ii–V–I',         'ii–V–I',          'major', 'ii7 | V7 | IM7 | IM7'),
    prog('1625',     'I–vi–ii–V',      'I–vi–ii–V',       'major', 'IM7 | vi7 | ii7 | V7'),
    prog('3625',     'iii–vi–ii–V',    'iii–vi–ii–V',     'major', 'iii7 | vi7 | ii7 | V7'),
    prog('251m',     'Minor iiø–V–i',  '단조 iiø–V–i',    'minor', 'iiø7 | V7 | i7 | i7'),
    prog('backdoor', 'Backdoor iv–♭VII–I', '백도어 iv–♭VII–I', 'major', 'iv7 | ♭VII7 | IM7 | IM7'),
  ] },
  { id: 'blues', name: 'Blues', ko: '블루스', items: [
    prog('blues',     '12-Bar',       '기본 12마디', 'major', 'I7 | I7 | I7 | I7 | IV7 | IV7 | I7 | I7 | V7 | IV7 | I7 | V7'),
    prog('jazzblues', 'Jazz 12-Bar',  '재즈 12마디', 'major', 'I7 | IV7 | I7 | I7 | IV7 | ♯iv°7 | I7 | V7/ii | ii7 | V7 | I7 V7/ii | ii7 V7'),
    prog('minblues',  'Minor 12-Bar', '단조 12마디', 'minor', 'i7 | i7 | i7 | i7 | iv7 | iv7 | i7 | i7 | ♭VI7 | V7 | i7 | V7'),
  ] },
  { id: 'minor', name: 'Minor', ko: '단조', items: [
    prog('andalusian', 'i–♭VII–♭VI–V',    'i–♭VII–♭VI–V',    'minor', 'i7 | ♭VII7 | ♭VIM7 | V7'),
    prog('epic',       'i–♭VI–♭III–♭VII', 'i–♭VI–♭III–♭VII', 'minor', 'i7 | ♭VIM7 | ♭IIIM7 | ♭VII7'),
    prog('145m',       'i–iv–V–i',        'i–iv–V–i',        'minor', 'i7 | iv7 | V7 | i7'),
  ] },
];
export const ALL_PROGRESSIONS = PROGRESSION_CATEGORIES.flatMap(c => c.items);
export const PROGRESSION_BY_ID: Record<string, Progression> =
  Object.fromEntries(ALL_PROGRESSIONS.map(p => [p.id, p]));

export const keyNotation = (root: number, quality: Quality): Notation =>
  keyUsesFlats(root, quality) ? 'flat' : 'sharp';

export const keyName = (root: number, quality: Quality): string =>
  (keyUsesFlats(root, quality) ? FLAT : SHARP)[root];

// The root's name follows its numeral: ♭VII of D♭ is C♭, never B. Where that
// would take a double flat (♭VI of G♭) the plain name stands in.
export function rootName(c: ProgressionChord, root: number, quality: Quality): string {
  return spellTone(keyName(root, quality), root, String(c.num), c.deg, false)
    ?? (keyUsesFlats(root, quality) ? FLAT : SHARP)[(root + c.deg) % 12];
}
