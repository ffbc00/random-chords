import { expect, test } from 'vitest';
import { ALL_SCALES, scaleNotes } from '../src/theory/scales';

const notes = (id: string, root: number, notation: 'sharp' | 'flat') =>
  scaleNotes(ALL_SCALES.find(s => s.id === id)!, root, notation).join(' ');

test('a scale is spelled by its own letters, not the ♯/♭ setting', () => {
  expect(notes('major', 5, 'sharp')).toBe('F G A B♭ C D E');
  expect(notes('major', 7, 'flat')).toBe('G A B C D E F♯');
  expect(notes('dorian', 7, 'sharp')).toBe('G A B♭ C D E F');
  expect(notes('har_min', 9, 'flat')).toBe('A B C D E F G♯');
  expect(notes('major', 6, 'flat')).toBe('G♭ A♭ B♭ C♭ D♭ E♭ F');
});

test('a scale that would need double accidentals drops to plain names', () => {
  expect(notes('major', 3, 'sharp')).toBe('D♯ F G G♯ A♯ C D');
});

test('every scale either uses seven letters once or is plain throughout', () => {
  for (const s of ALL_SCALES) for (let r = 0; r < 12; r++) for (const n of ['sharp', 'flat'] as const) {
    const names = scaleNotes(s, r, n);
    const wrong = n === 'sharp' ? '♭' : '♯';
    expect(new Set(names.map(x => x[0])).size === 7 || !names.some(x => x.includes(wrong))).toBe(true);
  }
});
