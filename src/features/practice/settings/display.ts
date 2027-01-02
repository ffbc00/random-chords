import type { ChordStyle } from '../../../theory/symbols';
import { all, byId } from '../../../ui/dom';
import { renderHome } from '../home';
import { t } from '../i18n';
import { S } from '../state';
import { renderFunc, renderItem, renderPeek, renderTones } from '../view';
import { renderChordCategories } from './chord-types';
import { renderKeyGroups } from './key-groups';
import { syncLevelChips } from './level-chips';

// ── Chord symbols ─────────────────────────────
export function syncSymbolChips(): void {
  all('#symbolRow .chip')
    .forEach(b => b.classList.toggle('on', b.dataset.style === S.chordStyle));
}

all('#symbolRow .chip').forEach(btn => {
  btn.addEventListener('click', () => {
    if (S.chordStyle === btn.dataset.style) return;
    S.chordStyle = btn.dataset.style as ChordStyle;
    syncSymbolChips();
    renderChordCategories();
    renderKeyGroups();
    renderHome();
    if (S.current) renderItem();
    renderPeek();
  });
});

// ── Chord tones and degrees ───────────────────
export const $showChordNotes = byId('showChordNotes');
export const $showDegreesBtn = byId('showDegreesBtn');
export const $doubleAccBtn   = byId('doubleAccBtn');
const $doubleAccRow   = byId('doubleAccRow');

// The spelling choice only has an effect while the notes are on screen
export function syncToneRows(): void {
  $doubleAccRow.style.display = S.showChordNotes ? '' : 'none';
}

function bindToneToggle(btn: HTMLElement, key: 'showChordNotes' | 'showDegrees' | 'doubleAcc'): void {
  btn.addEventListener('click', () => {
    S[key] = !S[key];
    btn.textContent = S[key] ? t('on') : t('off');
    btn.classList.toggle('on', S[key]);
    syncToneRows();
    syncLevelChips();
    renderTones(S.current);
  });
}
bindToneToggle($showChordNotes, 'showChordNotes');
bindToneToggle($showDegreesBtn, 'showDegrees');
bindToneToggle($doubleAccBtn,   'doubleAcc');
syncToneRows();

export const $showNextBtn = byId('showNextBtn');
$showNextBtn.addEventListener('click', () => {
  S.showNext = !S.showNext;
  $showNextBtn.textContent = S.showNext ? t('on') : t('off');
  $showNextBtn.classList.toggle('on', S.showNext);
  renderPeek();
});

// ── Roman numerals ────────────────────────────
all('#funcModeRow .chip').forEach(btn => {
  btn.addEventListener('click', () => {
    if (S.funcMode === btn.dataset.f) return;
    S.funcMode = btn.dataset.f as typeof S.funcMode;
    all('#funcModeRow .chip')
      .forEach(b => b.classList.toggle('on', b === btn));
    syncLevelChips();
    if (S.current && S.chordMode === 'key') renderFunc();
  });
});
