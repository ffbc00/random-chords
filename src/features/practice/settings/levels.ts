import { LEVELS, levelValues } from '../../../engine/levels';
import { byId } from '../../../ui/dom';
import { nm } from '../i18n';
import { resetDisplay } from '../session';
import { S } from '../state';
import { syncLevelChips } from './level-chips';
import { renderNoteGrid } from './roots';
import { setBpm, setInterval_, syncIntervalChips } from './timing';

const $levelRow = byId('levelRow');

function applyLevel(lv: (typeof LEVELS)[number], redraw: () => void): void {
  const v = levelValues(lv);
  setInterval_(v.interval);
  setBpm(v.bpm);
  S.activeRoots    = v.roots;
  S.activeTypes    = v.types;
  S.activeTensions = v.tensions;
  S.activeScales   = v.scales;
  S.voicing        = v.voicing;
  S.tensionProb    = v.tensionProb;
  S.maxTensions    = v.maxTensions;
  S.funcMode       = v.funcMode;
  S.showChordNotes = v.notes;
  S.showDegrees    = v.degrees;
  S.keySel         = v.keySel;
  S.progVoicing    = v.progVoicing;

  renderNoteGrid();
  syncIntervalChips();
  redraw();             // redraws the category lists, key groups, voicing, tensions
  resetDisplay();
}

export function renderLevels(redraw: () => void): void {
  $levelRow.innerHTML = '';
  LEVELS.forEach(lv => {
    const btn = document.createElement('button');
    btn.className = 'chip';
    btn.dataset.level = lv.id;
    btn.textContent = nm(lv);
    btn.addEventListener('click', () => applyLevel(lv, redraw));
    $levelRow.appendChild(btn);
  });
  syncLevelChips();
}
