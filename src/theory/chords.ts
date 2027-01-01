import { noteName, spellTone, type Notation } from './notes';

export interface Tension { id: string; sym: string; semi: number }
export interface TensionDegree { id: string; label: string; variants: Tension[] }
export interface ChordType { id: string; sym: string; iv: number[]; dg: string[] }
export interface ChordCategory {
  id: string; name: string; ko: string; ex: string;
  types?: ChordType[];
  tensions?: Tension[];
}
export interface ChordTone { note: string; deg: string }

/** Which tensions may land on a 7th, and how many at once (0 is no cap). */
export interface TensionChoice { activeTensions: Set<string>; maxTensions: number }
export interface Spelling { notation: Notation; doubleAcc: boolean }

// Tension variants, grouped by the degree each occupies. `semi` is the
// interval above the root; it also fixes the order inside the parentheses.
export const TENSION_DEGREES: TensionDegree[] = [
  { id:'9',  label:'9',  variants:[
      { id:'b9',  sym:'♭9',  semi:1 },
      { id:'n9',  sym:'9',    semi:2 },
      { id:'s9',  sym:'♯9',  semi:3 } ] },
  { id:'11', label:'11', variants:[
      { id:'n11', sym:'11',   semi:5 },
      { id:'s11', sym:'♯11', semi:6 } ] },
  { id:'13', label:'13', variants:[
      { id:'b13', sym:'♭13', semi:8 },
      { id:'n13', sym:'13',   semi:9 } ] },
];

export const ALL_TENSIONS = TENSION_DEGREES.flatMap(d => d.variants);

export const CATEGORIES: ChordCategory[] = [
  {
    id: 'triad', name: 'Triads', ko: '3화음',
    ex: 'C · Cm · Caug · Cdim · Csus4',
    // iv = semitones above the root, dg = the degree each one spells
    types: [
      { id:'maj',  sym:'',     iv:[0,4,7], dg:['1','3','5']    },
      { id:'min',  sym:'m',    iv:[0,3,7], dg:['1','♭3','5']   },
      { id:'aug',  sym:'aug',  iv:[0,4,8], dg:['1','3','♯5']   },
      { id:'dim',  sym:'dim',  iv:[0,3,6], dg:['1','♭3','♭5']  },
      { id:'sus4', sym:'sus4', iv:[0,5,7], dg:['1','4','5']    },
    ]
  },
  {
    id: 'seventh', name: '7th Chords', ko: '7화음',
    ex: 'CM7 · Cm7 · C7 · Cm7♭5 · C7♭5',
    types: [
      { id:'maj7',    sym:'M7',    iv:[0,4,7,11], dg:['1','3','5','7']      },
      { id:'min7',    sym:'m7',    iv:[0,3,7,10], dg:['1','♭3','5','♭7']    },
      { id:'dom7',    sym:'7',     iv:[0,4,7,10], dg:['1','3','5','♭7']     },
      { id:'hdim7',   sym:'m7♭5', iv:[0,3,6,10], dg:['1','♭3','♭5','♭7']   },
      { id:'dim7',    sym:'dim7',  iv:[0,3,6,9],  dg:['1','♭3','♭5','♭♭7']  },
      { id:'mMaj7',   sym:'mM7',   iv:[0,3,7,11], dg:['1','♭3','5','7']     },
      { id:'7b5',     sym:'7♭5',  iv:[0,4,6,10], dg:['1','3','♭5','♭7']    },
      { id:'aug7',    sym:'7♯5',  iv:[0,4,8,10], dg:['1','3','♯5','♭7']    },
      { id:'augMaj7', sym:'M7♯5', iv:[0,4,8,11], dg:['1','3','♯5','7']     },
      { id:'7sus4',   sym:'7sus4', iv:[0,5,7,10], dg:['1','4','5','♭7']     },
    ]
  },
  {
    id: 'tension', name: 'Tensions', ko: '텐션',
    ex: 'C7(♯9) · CM7(9, ♯11) · Cm7(9, 11, 13)',
    // Chips are the tension variants; they ride on whichever 7th chords are on
    tensions: ALL_TENSIONS,
  },
  {
    id: 'added', name: 'Added Tones', ko: '부가음',
    ex: 'Cadd9 · C6/9 · Cm6/9',
    // add2 keeps the 2nd below the 3rd; add9 lifts it an octave. Same pitch
    // classes, different shape under the hand — which is why both are here.
    types: [
      { id:'add9',  sym:'add9',  iv:[0,4,7,14],   dg:['1','3','5','9']        },
      { id:'add2',  sym:'add2',  iv:[0,2,4,7],    dg:['1','2','3','5']        },
      { id:'6',     sym:'6',     iv:[0,4,7,9],    dg:['1','3','5','6']        },
      { id:'69',    sym:'6/9',   iv:[0,4,7,9,14], dg:['1','3','5','6','9']    },
      { id:'madd9', sym:'madd9', iv:[0,3,7,14],   dg:['1','♭3','5','9']       },
      { id:'m6',    sym:'m6',    iv:[0,3,7,9],    dg:['1','♭3','5','6']       },
      { id:'m69',   sym:'m6/9',  iv:[0,3,7,9,14], dg:['1','♭3','5','6','9']   },
    ]
  },
];

export const ALL_TYPES = CATEGORIES.flatMap(c => c.types || []);

export const TYPE_BY_ID: Record<string, ChordType> = Object.fromEntries(ALL_TYPES.map(t => [t.id, t]));

// Which tension variants each 7th chord can carry. A variant left out is an
// avoid note: 11 swallows the 3rd of a major or dominant chord, so those take
// ♯11 instead; a dominant's 4th only appears as the suspension of 7sus4.
const TENSION_AVAIL: Record<string, string[]> = {
  maj7:    ['n9', 's11', 'n13'],
  min7:    ['n9', 'n11', 'n13'],
  dom7:    ['b9', 'n9', 's9', 's11', 'b13', 'n13'],
  hdim7:   ['n9', 'n11', 'b13'],                     // locrian ♮2
  dim7:    ['n9', 'n11', 'b13'],                     // a whole step above each chord tone
  mMaj7:   ['n9', 'n11', 'n13'],                     // melodic minor
  '7b5':   ['b9', 'n9', 's9', 'b13', 'n13'],         // the ♭5 is the ♯11, so no 11 either
  aug7:    ['n9', 's11'],                            // whole tone: the ♯5 is a chord tone
  augMaj7: ['n9', 's11'],                            // lydian augmented; 13 clashes with ♯5
  '7sus4': ['b9', 'n9', 'b13', 'n13'],               // the 4th is a chord tone here
};

// Two tensions share a degree only when they sit a whole step apart — ♭9 with
// ♯9. A half step (11/♯11, ♭13/13) means one swallows the other.
function degreePicks(variants: Tension[]): Tension[][] {
  const out: Tension[][] = [];
  for (let m = 1; m < (1 << variants.length); m++) {
    const pick = variants.filter((_, i) => m & (1 << i));
    const ok = pick.every((a, i) =>
      pick.every((b, j) => i === j || Math.abs(a.semi - b.semi) >= 2));
    if (ok) out.push(pick);
  }
  return out;
}

// Every combination the active chips allow on this chord: each degree is
// skipped or contributes one pick, and the all-empty result is dropped.
export function tensionCombos(typeId: string, { activeTensions, maxTensions }: TensionChoice): Tension[][] {
  const avail = TENSION_AVAIL[typeId];
  if (!avail) return [];
  const slots = TENSION_DEGREES
    .map(d => degreePicks(
      d.variants.filter(v => avail.includes(v.id) && activeTensions.has(v.id))))
    .filter(picks => picks.length);

  let combos: Tension[][] = [[]];
  for (const picks of slots) {
    combos = combos.flatMap(c => [c, ...picks.map(pk => [...c, ...pk])]);
  }
  return combos.filter(c => c.length && (!maxTensions || c.length <= maxTensions))
               .map(c => c.slice().sort((a, b) => a.semi - b.semi));
}

// A dominant carrying all four altered tensions is written alt, as a lead
// sheet would; everything else lists its tensions in parentheses.
const ALT_KEY = 'b9|s9|s11|b13';

export function tensionSuffix(typeId: string, tensions: Tension[]): string {
  const key = tensions.map(v => v.id).join('|');
  if (typeId === 'dom7' && key === ALT_KEY) return 'alt';
  return `(${tensions.map(v => v.sym).join(', ')})`;
}

// The chord's tones in order: the type's own intervals, then any tensions an
// octave above. Strict spelling piles up double flats on chords like D♭dim7
// (D♭ F♭ A♭♭ C♭♭). Unless the reader asks for those, a chord needing one
// drops to plain note names as a whole — mixing the two spellings inside one
// chord reads worse than either.
export function chordTones(
  typeId: string, rootPc: number, rootName: string, tensions: Tension[] | undefined,
  { notation, doubleAcc }: Spelling,
): ChordTone[] {
  const ty = TYPE_BY_ID[typeId];
  if (!ty) return [];
  const parts = ty.iv.map((iv, i) => ({ iv, dg: ty.dg[i] }));
  (tensions || []).forEach(v => parts.push({ iv: v.semi + 12, dg: v.sym }));

  const spelled = parts.map(t => spellTone(rootName, rootPc, t.dg, t.iv, doubleAcc));
  const strict  = spelled.every(n => n !== null);
  return parts.map((t, i) => ({
    note: strict ? spelled[i]! : noteName(rootPc + t.iv, notation),
    deg:  t.dg,
  }));
}
