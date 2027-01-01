export type Notation = 'sharp' | 'flat';

export const SHARP = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
export const FLAT  = ['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];

export function noteName(n: number, notation: Notation): string {
  return (notation === 'flat' ? FLAT : SHARP)[n % 12];
}

// Borrowed and substitute chords keep their own accidental regardless of the
// key's notation — ♭III in C major is E♭M7, never D♯M7.
export function noteNameAcc(n: number, acc: Notation | null | undefined, notation: Notation): string {
  return noteName(n, acc || notation);
}

const LETTERS   = ['C','D','E','F','G','A','B'];
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
const ACCIDENTAL: Record<string, string> = { '-2':'♭♭', '-1':'♭', '0':'', '1':'♯', '2':'♯♯' };

// A chord tone takes the letter its degree calls for: the ♭3 of C is E♭, never
// D♯. The root's own letter anchors the count and the accidental is whatever
// distance is left over. Returns null when no spelling is available within the
// allowed accidentals, which tells the caller to fall back.
export function spellTone(
  rootName: string, rootPc: number, degree: string, interval: number, allowDouble: boolean,
): string | null {
  const li  = LETTERS.indexOf(rootName[0]);
  const num = parseInt(degree.replace(/[^0-9]/g, ''), 10);
  if (li < 0 || !num) return null;
  const lt  = (li + (num - 1) % 7) % 7;
  const pc  = (rootPc + interval) % 12;
  const acc = ((pc - LETTER_PC[lt] + 126) % 12) - 6;
  if (!allowDouble && Math.abs(acc) > 1) return null;
  const mark = ACCIDENTAL[String(acc)];
  return mark === undefined ? null : LETTERS[lt] + mark;
}
