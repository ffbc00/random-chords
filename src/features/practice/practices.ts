import { buildPool, poolCount } from '../../engine/pool';
import type { TextKey } from '../../i18n/strings';
import { keyUsesFlats } from '../../theory/keys';
import { noteName } from '../../theory/notes';
import { ALL_SCALES } from '../../theory/scales';
import { styleRoman, symFor } from '../../theory/symbols';
import { messages, nm } from './i18n';
import { S } from './state';

/** One thing to practise: a card on the home screen and a line in the menu. */
export interface Practice {
  id: string;
  title: TextKey;
  group: TextKey;
  /** What sets this practice apart in the settings. */
  sets: Pick<typeof S, 'mode'> & Partial<Pick<typeof S, 'chordMode'>>;
  /** A taste of what comes up, for the card. */
  sample: () => string;
}

// A new practice is a new entry here; the home screen and the menu follow.
export const PRACTICES: Practice[] = [
  { id: 'type', title: 'practiceType', group: 'groupChords',
    sets: { mode: 'chord', chordMode: 'random' },
    sample: () => 'C' + symFor('maj7', S.chordStyle) },
  { id: 'function', title: 'practiceFunction', group: 'groupChords',
    sets: { mode: 'chord', chordMode: 'key' },
    sample: () => styleRoman('V7/ii', S.chordStyle) },
  { id: 'scale', title: 'practiceScale', group: 'groupScales',
    sets: { mode: 'scale' },
    sample: () => 'D ' + nm(ALL_SCALES.find(s => s.id === 'dorian')!) },
];

const isUp = (p: Practice) =>
  p.sets.mode === S.mode && (!p.sets.chordMode || p.sets.chordMode === S.chordMode);

/** The practice on screen, or the last one that was. */
export const currentPractice = (): Practice => PRACTICES.find(isUp)!;

/** What a practice is set to, in a few words. */
export function summary(p: Practice): string {
  const msg = messages();
  const n = poolCount(buildPool({ ...S, ...p.sets }), S.tensionProb);
  const count = msg.countMsg(n, p.sets.mode === 'scale');
  if (p.sets.chordMode !== 'key') return count;
  const key = noteName(S.keyRoot, keyUsesFlats(S.keyRoot, S.keyQuality) ? 'flat' : 'sharp');
  return `${msg.keyName(key, S.keyQuality)} · ${count}`;
}

/** How fast it moves on; every practice shares this. */
export const pace = () => S.timeMode === 'metro' ? `${S.bpm} BPM` : messages().everySec(S.interval);
