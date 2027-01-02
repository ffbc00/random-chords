import type { Notation } from './notes';

export type Quality = 'major' | 'minor';
export type Flavor  = 'natural' | 'harmonic' | 'melodic';
export type Voicing = 'tri' | 'sev' | 'ten' | 'add';
export type KeyGroupId =
  'diatonic' | 'secondary' | 'related' | 'subdom' | 'modal' | 'dimin' | 'sus';

export interface KeyGroup { id: KeyGroupId; name: string; ko: string; pair?: boolean }

/** One chord that functions in a key: [type id, roman numeral] per shape. */
export interface SingleItem {
  id: string; label: string; deg: number;
  acc?: Notation; flavor?: Flavor;
  tri: [string, string] | null;
  sev: [string, string] | null;
}
export interface PairHalf { deg: number; tri: string; sev: string }
/** A related II–V: two chords drilled as one. */
export interface PairItemDef {
  id: string; label: string;
  a: PairHalf; b: PairHalf;
  romanTri: string; romanSev: string;
}
export type KeyItem = SingleItem | PairItemDef;
export const isPairDef = (it: KeyItem): it is PairItemDef => 'romanSev' in it;

export interface KeyItemChoice {
  keyQuality: Quality; minorFlavors: Set<Flavor>; voicing: Set<Voicing>;
}

// Keys notated with flats, by tonic pitch class
const FLAT_MAJOR = new Set([5, 10, 3, 8, 1, 6]);
const FLAT_MINOR = new Set([2, 7, 0, 5, 10, 3]);

export function keyUsesFlats(root: number, quality: Quality): boolean {
  return quality === 'major' ? FLAT_MAJOR.has(root) : FLAT_MINOR.has(root);
}

export const KEY_GROUPS: KeyGroup[] = [
  { id:'diatonic',  name:'Diatonic',              ko:'다이어토닉'         },
  { id:'secondary', name:'Secondary Dominants',   ko:'세컨더리 도미넌트'  },
  { id:'related',   name:'Related II–V',          ko:'관련 II–V', pair:true },
  { id:'subdom',    name:'Substitute Dominants',  ko:'대리 도미넌트'      },
  { id:'modal',     name:'Modal Interchange',     ko:'모달 인터체인지'    },
  { id:'dimin',     name:'Diminished',            ko:'디미니시드'         },
  { id:'sus',       name:'Sus & Cadential',       ko:'Sus 계열'           },
];

export const MINOR_FLAVORS: { id: Flavor; name: string; ko: string }[] = [
  { id:'natural',  name:'Natural',  ko:'자연' },
  { id:'harmonic', name:'Harmonic', ko:'화성' },
  { id:'melodic',  name:'Melodic',  ko:'가락' },
];

export const KEY_TABLES: Record<Quality, Record<KeyGroupId, KeyItem[]>> = {
  major: {
    diatonic: [
      { id:'I',   label:'I',    deg:0,  tri:['maj','I'],    sev:['maj7','IM7']    },
      { id:'ii',  label:'ii',   deg:2,  tri:['min','ii'],   sev:['min7','ii7']    },
      { id:'iii', label:'iii',  deg:4,  tri:['min','iii'],  sev:['min7','iii7']   },
      { id:'IV',  label:'IV',   deg:5,  tri:['maj','IV'],   sev:['maj7','IVM7']   },
      { id:'V',   label:'V',    deg:7,  tri:['maj','V'],    sev:['dom7','V7']     },
      { id:'vi',  label:'vi',   deg:9,  tri:['min','vi'],   sev:['min7','vi7']    },
      { id:'vii', label:'vii°', deg:11, tri:['dim','vii°'], sev:['hdim7','viiø7'] },
    ],
    secondary: [
      { id:'V/ii',  label:'V/ii',  deg:9,  tri:['maj','V/ii'],  sev:['dom7','V7/ii']  },
      { id:'V/iii', label:'V/iii', deg:11, tri:['maj','V/iii'], sev:['dom7','V7/iii'] },
      { id:'V/IV',  label:'V/IV',  deg:0,  tri:['maj','V/IV'],  sev:['dom7','V7/IV']  },
      { id:'V/V',   label:'V/V',   deg:2,  tri:['maj','V/V'],   sev:['dom7','V7/V']   },
      { id:'V/vi',  label:'V/vi',  deg:4,  tri:['maj','V/vi'],  sev:['dom7','V7/vi']  },
    ],
    related: [
      { id:'→ii',  label:'→ ii',  a:{deg:4,  tri:'dim', sev:'hdim7'}, b:{deg:9,  tri:'maj', sev:'dom7'}, romanTri:'ii°–V / ii',  romanSev:'iiø7–V7 / ii'  },
      { id:'→iii', label:'→ iii', a:{deg:6,  tri:'dim', sev:'hdim7'}, b:{deg:11, tri:'maj', sev:'dom7'}, romanTri:'ii°–V / iii', romanSev:'iiø7–V7 / iii' },
      { id:'→IV',  label:'→ IV',  a:{deg:7,  tri:'min', sev:'min7' }, b:{deg:0,  tri:'maj', sev:'dom7'}, romanTri:'ii–V / IV',   romanSev:'ii7–V7 / IV'   },
      { id:'→V',   label:'→ V',   a:{deg:9,  tri:'min', sev:'min7' }, b:{deg:2,  tri:'maj', sev:'dom7'}, romanTri:'ii–V / V',    romanSev:'ii7–V7 / V'    },
      { id:'→vi',  label:'→ vi',  a:{deg:11, tri:'dim', sev:'hdim7'}, b:{deg:4,  tri:'maj', sev:'dom7'}, romanTri:'ii°–V / vi',  romanSev:'iiø7–V7 / vi'  },
    ],
    subdom: [
      { id:'sub/I',   label:'subV/I',   deg:1,  acc:'flat', tri:['maj','subV/I'],   sev:['dom7','subV7/I']   },
      { id:'sub/ii',  label:'subV/ii',  deg:3,  acc:'flat', tri:['maj','subV/ii'],  sev:['dom7','subV7/ii']  },
      { id:'sub/iii', label:'subV/iii', deg:5,  acc:'flat', tri:['maj','subV/iii'], sev:['dom7','subV7/iii'] },
      { id:'sub/IV',  label:'subV/IV',  deg:6,  acc:'flat', tri:['maj','subV/IV'],  sev:['dom7','subV7/IV']  },
      { id:'sub/V',   label:'subV/V',   deg:8,  acc:'flat', tri:['maj','subV/V'],   sev:['dom7','subV7/V']   },
      { id:'sub/vi',  label:'subV/vi',  deg:10, acc:'flat', tri:['maj','subV/vi'],  sev:['dom7','subV7/vi']  },
    ],
    modal: [
      { id:'i',     label:'i',     deg:0,              tri:['min','i'],     sev:['min7','i7']       },
      { id:'iiø',   label:'iiø',   deg:2,              tri:['dim','ii°'],   sev:['hdim7','iiø7']    },
      { id:'bIII',  label:'♭III',  deg:3,  acc:'flat', tri:['maj','♭III'],  sev:['maj7','♭IIIM7']   },
      { id:'iv',    label:'iv',    deg:5,              tri:['min','iv'],    sev:['min7','iv7']      },
      { id:'v',     label:'v',     deg:7,              tri:['min','v'],     sev:['min7','v7']       },
      { id:'bVI',   label:'♭VI',   deg:8,  acc:'flat', tri:['maj','♭VI'],   sev:['maj7','♭VIM7']    },
      { id:'bVII',  label:'♭VII',  deg:10, acc:'flat', tri:['maj','♭VII'],  sev:['dom7','♭VII7']    },
      { id:'bII',   label:'♭II',   deg:1,  acc:'flat', tri:['maj','♭II'],   sev:['maj7','♭IIM7']    },
    ],
    dimin: [
      { id:'#i',   label:'♯i°',   deg:1,  acc:'sharp', tri:['dim','♯i°'],   sev:['dim7','♯i°7']   },
      { id:'#ii',  label:'♯ii°',  deg:3,  acc:'sharp', tri:['dim','♯ii°'],  sev:['dim7','♯ii°7']  },
      { id:'#iv',  label:'♯iv°',  deg:6,  acc:'sharp', tri:['dim','♯iv°'],  sev:['dim7','♯iv°7']  },
      { id:'#v',   label:'♯v°',   deg:8,  acc:'sharp', tri:['dim','♯v°'],   sev:['dim7','♯v°7']   },
      { id:'vii°', label:'vii°',  deg:11,              tri:['dim','vii°'],  sev:['dim7','vii°7']  },
    ],
    sus: [
      { id:'Isus4',  label:'Isus4',  deg:0, tri:['sus4','Isus4'],  sev:null              },
      { id:'Vsus4',  label:'Vsus4',  deg:7, tri:['sus4','Vsus4'],  sev:['7sus4','V7sus4'] },
    ],
  },
  minor: {
    diatonic: [
      // Natural
      { id:'n-i',    label:'i',     deg:0,  flavor:'natural', tri:['min','i'],     sev:['min7','i7']      },
      { id:'n-ii',   label:'ii°',   deg:2,  flavor:'natural', tri:['dim','ii°'],   sev:['hdim7','iiø7']   },
      { id:'n-bIII', label:'♭III',  deg:3,  flavor:'natural', tri:['maj','♭III'],  sev:['maj7','♭IIIM7']  },
      { id:'n-iv',   label:'iv',    deg:5,  flavor:'natural', tri:['min','iv'],    sev:['min7','iv7']     },
      { id:'n-v',    label:'v',     deg:7,  flavor:'natural', tri:['min','v'],     sev:['min7','v7']      },
      { id:'n-bVI',  label:'♭VI',   deg:8,  flavor:'natural', tri:['maj','♭VI'],   sev:['maj7','♭VIM7']   },
      { id:'n-bVII', label:'♭VII',  deg:10, flavor:'natural', tri:['maj','♭VII'],  sev:['dom7','♭VII7']   },
      // Harmonic
      { id:'h-i',    label:'i',      deg:0,  flavor:'harmonic', tri:['min','i'],       sev:['mMaj7','i(M7)']      },
      { id:'h-ii',   label:'ii°',    deg:2,  flavor:'harmonic', tri:['dim','ii°'],     sev:['hdim7','iiø7']       },
      { id:'h-bIII', label:'♭III+',  deg:3,  flavor:'harmonic', tri:['aug','♭III+'],   sev:['augMaj7','♭III+M7']  },
      { id:'h-iv',   label:'iv',     deg:5,  flavor:'harmonic', tri:['min','iv'],      sev:['min7','iv7']         },
      { id:'h-V',    label:'V',      deg:7,  flavor:'harmonic', tri:['maj','V'],       sev:['dom7','V7']          },
      { id:'h-bVI',  label:'♭VI',    deg:8,  flavor:'harmonic', tri:['maj','♭VI'],     sev:['maj7','♭VIM7']       },
      { id:'h-vii',  label:'vii°',   deg:11, flavor:'harmonic', acc:'sharp', tri:['dim','vii°'], sev:['dim7','vii°7']   },
      // Melodic
      { id:'m-i',    label:'i',      deg:0,  flavor:'melodic', tri:['min','i'],       sev:['mMaj7','i(M7)']      },
      { id:'m-ii',   label:'ii',     deg:2,  flavor:'melodic', tri:['min','ii'],      sev:['min7','ii7']         },
      { id:'m-bIII', label:'♭III+',  deg:3,  flavor:'melodic', tri:['aug','♭III+'],   sev:['augMaj7','♭III+M7']  },
      { id:'m-IV',   label:'IV',     deg:5,  flavor:'melodic', tri:['maj','IV'],      sev:['dom7','IV7']         },
      { id:'m-V',    label:'V',      deg:7,  flavor:'melodic', tri:['maj','V'],       sev:['dom7','V7']          },
      { id:'m-vi',   label:'vi°',    deg:9,  flavor:'melodic', tri:['dim','vi°'],     sev:['hdim7','viø7']       },
      { id:'m-vii',  label:'vii°',   deg:11, flavor:'melodic', acc:'sharp', tri:['dim','vii°'], sev:['hdim7','viiø7']  },
    ],
    secondary: [
      { id:'V/iv',   label:'V/iv',   deg:0,  tri:['maj','V/iv'],   sev:['dom7','V7/iv']   },
      { id:'V/v',    label:'V/v',    deg:2,  tri:['maj','V/v'],    sev:['dom7','V7/v']    },
      { id:'V/bVI',  label:'V/♭VI',  deg:3,  tri:['maj','V/♭VI'],  sev:['dom7','V7/♭VI']  },
      { id:'V/bVII', label:'V/♭VII', deg:5,  tri:['maj','V/♭VII'], sev:['dom7','V7/♭VII'] },
      { id:'V/bIII', label:'V/♭III', deg:10, tri:['maj','V/♭III'], sev:['dom7','V7/♭III'] },
    ],
    related: [
      { id:'→iv',   label:'→ iv',   a:{deg:7,  tri:'dim', sev:'hdim7'}, b:{deg:0,  tri:'maj', sev:'dom7'}, romanTri:'ii°–V / iv',  romanSev:'iiø7–V7 / iv'   },
      { id:'→v',    label:'→ v',    a:{deg:9,  tri:'dim', sev:'hdim7'}, b:{deg:2,  tri:'maj', sev:'dom7'}, romanTri:'ii°–V / v',   romanSev:'iiø7–V7 / v'    },
      { id:'→bVI',  label:'→ ♭VI',  a:{deg:10, tri:'min', sev:'min7' }, b:{deg:3,  tri:'maj', sev:'dom7'}, romanTri:'ii–V / ♭VI',  romanSev:'ii7–V7 / ♭VI'   },
      { id:'→bVII', label:'→ ♭VII', a:{deg:0,  tri:'min', sev:'min7' }, b:{deg:5,  tri:'maj', sev:'dom7'}, romanTri:'ii–V / ♭VII', romanSev:'ii7–V7 / ♭VII'  },
      { id:'→bIII', label:'→ ♭III', a:{deg:5,  tri:'min', sev:'min7' }, b:{deg:10, tri:'maj', sev:'dom7'}, romanTri:'ii–V / ♭III', romanSev:'ii7–V7 / ♭III'  },
    ],
    subdom: [
      { id:'sub/i',    label:'subV/i',    deg:1,  acc:'flat', tri:['maj','subV/i'],    sev:['dom7','subV7/i']    },
      { id:'sub/iv',   label:'subV/iv',   deg:6,  acc:'flat', tri:['maj','subV/iv'],   sev:['dom7','subV7/iv']   },
      { id:'sub/v',    label:'subV/v',    deg:8,  acc:'flat', tri:['maj','subV/v'],    sev:['dom7','subV7/v']    },
      { id:'sub/bVI',  label:'subV/♭VI',  deg:9,  acc:'flat', tri:['maj','subV/♭VI'],  sev:['dom7','subV7/♭VI']  },
      { id:'sub/bVII', label:'subV/♭VII', deg:11, acc:'flat', tri:['maj','subV/♭VII'], sev:['dom7','subV7/♭VII'] },
      { id:'sub/bIII', label:'subV/♭III', deg:4,  acc:'flat', tri:['maj','subV/♭III'], sev:['dom7','subV7/♭III'] },
    ],
    modal: [
      { id:'I',   label:'I',    deg:0,             tri:['maj','I'],   sev:['maj7','IM7']   },
      { id:'ii',  label:'ii',   deg:2,             tri:['min','ii'],  sev:['min7','ii7']   },
      { id:'IV',  label:'IV',   deg:5,             tri:['maj','IV'],  sev:['dom7','IV7']   },
      { id:'vi',  label:'vi',   deg:9,             tri:['min','vi'],  sev:['min7','vi7']   },
      { id:'bII', label:'♭II',  deg:1, acc:'flat', tri:['maj','♭II'], sev:['maj7','♭IIM7'] },
    ],
    // One for each whole step between neighbouring diatonic roots:
    // i–ii, ♭III–iv, iv–v, ♭VI–♭VII, ♭VII–i. Accidentals read against the
    // parallel major, as ♭III · ♭VI · ♭VII above do, so the raised ♭III and
    // ♭VI come out bare.
    dimin: [
      { id:'#i',   label:'♯i°',  deg:1,  acc:'sharp', tri:['dim','♯i°'],  sev:['dim7','♯i°7']  },
      { id:'iii°', label:'iii°', deg:4,  acc:'sharp', tri:['dim','iii°'], sev:['dim7','iii°7'] },
      { id:'#iv',  label:'♯iv°', deg:6,  acc:'sharp', tri:['dim','♯iv°'], sev:['dim7','♯iv°7'] },
      { id:'vi°',  label:'vi°',  deg:9,  acc:'sharp', tri:['dim','vi°'],  sev:['dim7','vi°7']  },
      { id:'vii°', label:'vii°', deg:11, acc:'sharp', tri:['dim','vii°'], sev:['dim7','vii°7'] },
    ],
    sus: [
      // sus chords have no third, so no major/minor quality — uppercase throughout
      { id:'isus4',  label:'Isus4',  deg:0, tri:['sus4','Isus4'],  sev:null               },
      { id:'ivsus4', label:'IVsus4', deg:5, tri:['sus4','IVsus4'], sev:null               },
      { id:'Vsus4',  label:'Vsus4',  deg:7, tri:['sus4','Vsus4'],  sev:['7sus4','V7sus4'] },
    ],
  },
};

// Items of a key group, with the minor-flavor filter applied.
//
// The three minor scales overlap, so with more than one enabled the same chord
// can appear several times (iv is identical in natural and harmonic). Collapse
// those, keeping the first in table order (natural → harmonic → melodic).
// Whether two entries collide depends on the active voicing: harmonic i and
// natural i are the same triad but differ as 7ths — i(M7) vs i7.
export function itemsFor(
  groupId: KeyGroupId, { keyQuality, minorFlavors, voicing }: KeyItemChoice,
): KeyItem[] {
  const items = KEY_TABLES[keyQuality][groupId]
    .filter(it => isPairDef(it) || !it.flavor || minorFlavors.has(it.flavor));

  if (!items.some(it => !isPairDef(it) && it.flavor)) return items;

  const seen = new Set<string>();
  return items.filter(it => {
    if (isPairDef(it)) return true;
    const k = [
      it.deg,
      (voicing.has('tri') || voicing.has('add')) && it.tri ? it.tri[0] : '',
      (voicing.has('sev') || voicing.has('ten')) && it.sev ? it.sev[0] : '',
    ].join('|');
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
