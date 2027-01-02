import { noteName, spellTone, type Notation } from './notes';

export interface Scale { id: string; name: string; ko: string; intervals: number[] }
export interface ScaleCategory { id: string; name: string; ko: string; scales: Scale[] }

export const SCALE_CATEGORIES: ScaleCategory[] = [
  {
    id: 'basic', name: 'Basic', ko: '기본',
    scales: [
      { id: 'major',    name: 'Major',          ko: '장음계',     intervals: [0,2,4,5,7,9,11] },
      { id: 'nat_min',  name: 'Natural Minor',  ko: '자연단음계', intervals: [0,2,3,5,7,8,10] },
      { id: 'har_min',  name: 'Harmonic Minor', ko: '화성단음계', intervals: [0,2,3,5,7,8,11] },
      { id: 'mel_min',  name: 'Melodic Minor',  ko: '가락단음계', intervals: [0,2,3,5,7,9,11] },
    ]
  },
  {
    id: 'modes', name: 'Church Modes', ko: '교회 선법',
    scales: [
      { id: 'ionian',     name: 'Ionian',     ko: '이오니안',   intervals: [0,2,4,5,7,9,11] },
      { id: 'dorian',     name: 'Dorian',     ko: '도리안',     intervals: [0,2,3,5,7,9,10] },
      { id: 'phrygian',   name: 'Phrygian',   ko: '프리지안',   intervals: [0,1,3,5,7,8,10] },
      { id: 'lydian',     name: 'Lydian',     ko: '리디안',     intervals: [0,2,4,6,7,9,11] },
      { id: 'mixolydian', name: 'Mixolydian', ko: '믹솔리디안', intervals: [0,2,4,5,7,9,10] },
      { id: 'aeolian',    name: 'Aeolian',    ko: '에올리안',   intervals: [0,2,3,5,7,8,10] },
      { id: 'locrian',    name: 'Locrian',    ko: '로크리안',   intervals: [0,1,3,5,6,8,10] },
    ]
  },
];
export const ALL_SCALES = SCALE_CATEGORIES.flatMap(c => c.scales);

// A seven-note scale uses each letter once, so F major has a B♭ whatever the
// ♯/♭ setting says. The setting only names the root. Where that would take a
// double accidental (D♯ major), the whole scale drops to plain note names, as
// chords do.
export function scaleNotes(scale: Scale, root: number, notation: Notation): string[] {
  const rootName = noteName(root, notation);
  const spelled  = scale.intervals.map((iv, i) => spellTone(rootName, root, String(i + 1), iv, false));
  return spelled.every(n => n !== null)
    ? spelled as string[]
    : scale.intervals.map(iv => noteName(root + iv, notation));
}
