import { TYPE_BY_ID } from './chords';

export type ChordStyle = 'std' | 'jazz';

// Jazz chord symbols, the shorthand of handwritten lead sheets: a triangle for
// the major seventh, a dash for minor, a circle for diminished and a slashed
// circle for half-diminished. Types not listed read the same either way.
// The triangle is ▵ (U+25B5), the small one: △ stands as tall as a capital
// and swamps the letter it follows. The dash is the keyboard hyphen.
const JAZZ_SYM: Record<string, string> = {
  min:'-',   aug:'+',     dim:'°',
  maj7:'▵7', min7:'-7',   hdim7:'ø7',  dim7:'°7',
  mMaj7:'-▵7', aug7:'+7', augMaj7:'+▵7',
  m6:'-6',   madd9:'-add9', m69:'-6/9',
};

export function symFor(typeId: string, style: ChordStyle): string {
  if (style === 'jazz' && typeId in JAZZ_SYM) return JAZZ_SYM[typeId];
  return TYPE_BY_ID[typeId].sym;
}

// Roman numerals follow suit, Berklee-fashion: every numeral in capitals with
// the chord's quality written after it the way the chord itself is written —
// ii7 → II-7, IM7 → I▵7, i(M7) → I-▵7, vii°7 → VII°7. A numeral after a slash
// names the key a chord is borrowed toward, not a chord, so it only capitalises:
// V7/ii → V7/II.
const ROMAN_TOKEN =
  /(?<![A-Za-z])([♭♯]?)(VII|III|II|IV|VI|V|I|vii|iii|ii|iv|vi|v|i)(?![ivIV])(\+|°|ø)?(\(M7\)|M7|7|6\/9|6|add9)?/g;

export function styleRoman(r: string, style: ChordStyle): string {
  if (style !== 'jazz' || !r) return r;
  return r.replace(ROMAN_TOKEN, (_m, acc: string, num: string, q: string | undefined, ext: string | undefined, at: number, str: string) => {
    const N = acc + num.toUpperCase();
    if (str[at - 1] === '/') return N;
    q = q || ''; ext = ext || '';
    if (q === '+')       return N + '+' + (ext === 'M7' ? '▵7' : ext);
    if (q)               return N + q + ext;          // ° and ø already say it all
    if (ext === '(M7)')  return N + '-▵7';
    if (ext === 'M7')    return N + '▵7';
    return N + (num === num.toLowerCase() ? '-' : '') + ext;
  });
}
