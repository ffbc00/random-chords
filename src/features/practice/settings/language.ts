import type { Lang, TextKey } from '../../../i18n/strings';
import { all, byId } from '../../../ui/dom';
import { renderHome } from '../home';
import { t } from '../i18n';
import { syncPracticeTitle } from '../menu';
import { S } from '../state';
import {
  $current, $scaleName, $startBtn, fitChord, renderItem, renderKeyBadge, renderPeek,
  renderPoolCount, renderProgress, syncBackBtn,
} from '../view';
import { renderChordCategories, renderKeyTensions } from './chord-types';
import {
  $doubleAccBtn, $showChordNotes, $showDegreesBtn, $showNextBtn, syncSymbolChips, syncToneRows,
} from './display';
import { renderKeyGroups, syncVoicing } from './key-groups';
import { renderLevels } from './levels';
import { syncPanelTitle } from './panel';
import { $showNotesToggle, renderScaleCategories } from './scale-types';
import { $clickBtn, $silentPlayBtn, applyTiming, renderBeatChips } from './timing';

function syncToneToggles(): void {
  $showChordNotes.classList.toggle('on', S.showChordNotes);
  $showDegreesBtn.classList.toggle('on', S.showDegrees);
  $doubleAccBtn.classList.toggle('on', S.doubleAcc);
  $showNotesToggle.classList.toggle('on', S.showNotes);
  syncToneRows();
}

export function applyI18n(): void {
  document.documentElement.lang = S.lang;
  all('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n as TextKey);
  });
  all('[data-i18n-label]').forEach(el => {
    el.setAttribute('aria-label', t(el.dataset.i18nLabel as TextKey));
  });
  syncPracticeTitle();
  syncPanelTitle();
  renderHome();
  byId<HTMLInputElement>('customSec').placeholder = t('secPlaceholder');
  all('#langRow .chip')
    .forEach(b => b.classList.toggle('on', b.dataset.lang === S.lang));

  // Toggles whose label depends on their own state
  $showNotesToggle.textContent = S.showNotes      ? t('on') : t('off');
  $showChordNotes.textContent  = S.showChordNotes ? t('on') : t('off');
  $showDegreesBtn.textContent  = S.showDegrees    ? t('on') : t('off');
  $doubleAccBtn.textContent    = S.doubleAcc      ? t('on') : t('off');
  $showNextBtn.textContent     = S.showNext       ? t('on') : t('off');
  $clickBtn.textContent        = S.click          ? t('on') : t('off');
  $silentPlayBtn.textContent   = S.silentPlay     ? t('on') : t('off');
  $showNextBtn.classList.toggle('on', S.showNext);
  $clickBtn.classList.toggle('on', S.click);
  $silentPlayBtn.classList.toggle('on', S.silentPlay);
  syncSymbolChips();
  all('#funcModeRow .chip')
    .forEach(b => b.classList.toggle('on', b.dataset.f === S.funcMode));
  $startBtn.textContent = S.running ? t('pause') : (S.current ? t('resume') : t('start'));

  syncToneToggles();

  // Content rendered from data tables
  renderLevels(applyI18n);
  renderBeatChips();
  applyTiming();
  renderChordCategories();
  renderScaleCategories();
  renderKeyGroups();
  syncVoicing();
  renderKeyTensions();
  renderKeyBadge();
  renderProgress();
  renderPoolCount();
  renderPeek();
  syncBackBtn();
  if (S.current) renderItem();
  else if (S.mode === 'scale') $scaleName.textContent = t('ready');
  else { $current.textContent = t('ready'); fitChord(); }
}

all('#langRow .chip').forEach(btn => {
  btn.addEventListener('click', () => {
    if (S.lang === btn.dataset.lang) return;
    S.lang = btn.dataset.lang as Lang;
    applyI18n();
  });
});
