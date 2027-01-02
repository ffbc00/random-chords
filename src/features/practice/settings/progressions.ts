import type { KeyMove, ProgressionVoicing } from '../../../engine/progression';
import type { TextKey } from '../../../i18n/strings';
import { PROGRESSION_BY_ID, PROGRESSION_CATEGORIES, keyName } from '../../../theory/progressions';
import { byId } from '../../../ui/dom';
import { nm, t } from '../i18n';
import { resetDisplay } from '../session';
import { S } from '../state';
import { renderKeyTensions } from './chord-types';

const $progList       = byId('progList');
const $progRootGrid   = byId('progRootGrid');
const $progMoveRow    = byId('progMoveRow');
const $progRoundsWrap = byId('progRoundsWrap');
const $progRoundsRow  = byId('progRoundsRow');
const $progVoicingRow = byId('progVoicingRow');
const $hideNamesBtn   = byId('hideNamesBtn');

const MOVES: [KeyMove, TextKey][] = [
  ['fourths', 'moveFourths'], ['semitone', 'moveSemitone'], ['random', 'moveRandom'], ['same', 'moveSame'],
];
const VOICINGS: [ProgressionVoicing, TextKey][] = [
  ['tri', 'triads'], ['sev', 'sevenths'], ['ten', 'tensionsAxis'],
];
const ROUNDS = [1, 2, 4];

// A row where exactly one is chosen. Any choice here changes the chords to
// come, so the run starts over with it.
function choices<V>(
  row: HTMLElement, options: [V, string][], current: V, pick: (v: V) => void, cls = 'chip',
): void {
  row.replaceChildren(...options.map(([value, label]) => {
    const b = document.createElement('button');
    b.className = cls + (value === current ? (cls === 'note-btn' ? ' key-on' : ' on') : '');
    b.textContent = label;
    b.addEventListener('click', () => {
      if (value === current) return;
      pick(value);
      renderProgressionSettings();
      resetDisplay();
    });
    return b;
  }));
}

export function renderProgressionSettings(): void {
  $progList.replaceChildren(...PROGRESSION_CATEGORIES.map(c => {
    const group = document.createElement('div');
    group.className = 'sub-row';
    const label = document.createElement('span');
    label.className = 'sub-label';
    label.textContent = nm(c);
    const row = document.createElement('div');
    row.className = 'flavor-row';
    choices(row, c.items.map(p => [p.id, nm(p)]), S.progId, v => { S.progId = v; }, 'type-chip');
    group.append(label, row);
    return group;
  }));

  const { quality } = PROGRESSION_BY_ID[S.progId];
  choices($progRootGrid, [...Array(12).keys()].map(r => [r, keyName(r, quality)]),
          S.progRoot, v => { S.progRoot = v; }, 'note-btn');
  choices($progMoveRow, MOVES.map(([v, k]) => [v, t(k)]), S.progMove, v => { S.progMove = v; });
  choices($progRoundsRow, ROUNDS.map(n => [n, String(n)]), S.progRounds, v => { S.progRounds = v; });
  $progRoundsWrap.style.display = S.progMove === 'same' ? 'none' : '';   // it never leaves the key
  choices($progVoicingRow, VOICINGS.map(([v, k]) => [v, t(k)]), S.progVoicing, v => {
    S.progVoicing = v;
    renderKeyTensions();
  });
  $hideNamesBtn.textContent = S.progHideNames ? t('on') : t('off');
  $hideNamesBtn.classList.toggle('on', S.progHideNames);
}

$hideNamesBtn.addEventListener('click', () => {
  S.progHideNames = !S.progHideNames;
  renderProgressionSettings();
  resetDisplay();
});
