import { SCALE_CATEGORIES } from '../../../theory/scales';
import { byId } from '../../../ui/dom';
import { nm, t } from '../i18n';
import { S } from '../state';
import { renderScale } from '../view';
import { renderToggleGroups } from './toggle-groups';

const $scaleCatGrid  = byId('scaleCatGrid');
const openScaleCats  = new Set<string>();

export function renderScaleCategories(): void {
  renderToggleGroups($scaleCatGrid, SCALE_CATEGORIES, {
    itemsOf: c  => c.scales,
    idOf:    sc => sc.id,
    labelOf: sc => nm(sc),
    selOf:   () => S.activeScales,
    openSet: openScaleCats,
  });
}

export const $showNotesToggle = byId('showNotesToggle');
$showNotesToggle.addEventListener('click', () => {
  S.showNotes = !S.showNotes;
  $showNotesToggle.textContent = S.showNotes ? t('on') : t('off');
  $showNotesToggle.classList.toggle('on', S.showNotes);
  if (S.mode === 'scale' && S.current) renderScale();
});
