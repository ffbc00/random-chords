import type { TextKey } from '../../../i18n/strings';
import { CATEGORIES, TENSION_DEGREES, TYPE_BY_ID, type ChordCategory } from '../../../theory/chords';
import { symFor } from '../../../theory/symbols';
import { byId } from '../../../ui/dom';
import { t } from '../i18n';
import { refreshPool } from '../session';
import { S } from '../state';
import { renderToggleGroups } from './toggle-groups';

const $catGrid       = byId('catGrid');
const openChordCats  = new Set<string>();

export function renderChordCategories(): void {
  renderToggleGroups<ChordCategory, { id: string; sym: string }>($catGrid, CATEGORIES, {
    itemsOf: c  => c.tensions || c.types || [],
    idOf:    it => it.id,
    labelOf: it => TYPE_BY_ID[it.id] ? (symFor(it.id, S.chordStyle) || 'maj') : it.sym,
    selOf:   c  => c.tensions ? S.activeTensions : S.activeTypes,
    openSet: openChordCats,
    rowsOf:  c  => c.tensions
      ? TENSION_DEGREES.map(d => ({ label: d.label, items: d.variants }))
      : null,
    extraOf: c  => c.tensions ? tensionOptionRows() : null,
  });
}

const TENSION_PROBS = [25, 50, 75, 100];
const MAX_TENSIONS  = [1, 2, 3, 0];   // 0 is no cap

// How tensions come out, as opposed to which ones are allowed. Both modes show
// these rows on the same state, beside the chips they qualify.
function tensionOptionRows(): DocumentFragment {
  const frag = document.createDocumentFragment();

  const changed = () => {
    renderKeyTensions();
    renderChordCategories();   // the other copy of these rows
    refreshPool();
  };

  function optRow(
    key: TextKey, values: number[], current: number,
    apply: (v: number) => void, fmt: (v: number) => string,
  ): void {
    const wrap = document.createElement('div');
    wrap.className = 'ten-opt';
    const label = document.createElement('div');
    label.className = 'ten-opt-label';
    label.textContent = t(key);
    const chips = document.createElement('div');
    chips.className = 'ten-row';
    values.forEach(v => {
      const chip = document.createElement('button');
      chip.className = 'type-chip' + (v === current ? ' on' : '');
      chip.textContent = fmt(v);
      chip.addEventListener('click', () => { apply(v); changed(); });
      chips.appendChild(chip);
    });
    wrap.append(label, chips);
    frag.appendChild(wrap);
  }

  optRow('tensionProb', TENSION_PROBS, S.tensionProb,
         v => S.tensionProb = v, v => v + '%');
  optRow('maxTensions', MAX_TENSIONS, S.maxTensions,
         v => S.maxTensions = v, v => v ? String(v) : t('noCap'));
  return frag;
}

const $keyTensionRows  = byId('keyTensionRows');
const $progTensionRows = byId('progTensionRows');

// The same chips as the Tensions category, on the same state, placed where the
// voicing axis that uses them lives.
export function renderKeyTensions(): void {
  $keyTensionRows.innerHTML  = '';
  $progTensionRows.innerHTML = '';
  const home = S.mode === 'prog'
    ? S.progVoicing === 'ten' && $progTensionRows
    : S.voicing.has('ten') && $keyTensionRows;
  if (!home) return;

  const changed = () => {
    renderKeyTensions();
    renderChordCategories();   // the other copy of these chips
    refreshPool();
  };

  TENSION_DEGREES.forEach(d => {
    const row = document.createElement('div');
    row.className = 'ten-row';
    const label = document.createElement('button');
    label.className = 'ten-label' +
      (d.variants.some(v => S.activeTensions.has(v.id)) ? ' on' : '');
    label.textContent = d.label;
    label.addEventListener('click', () => {
      const allOn = d.variants.every(v => S.activeTensions.has(v.id));
      d.variants.forEach(v =>
        allOn ? S.activeTensions.delete(v.id) : S.activeTensions.add(v.id));
      changed();
    });
    row.appendChild(label);

    d.variants.forEach(v => {
      const chip = document.createElement('button');
      chip.className = 'type-chip' + (S.activeTensions.has(v.id) ? ' on' : '');
      chip.textContent = v.sym;
      chip.addEventListener('click', () => {
        if (S.activeTensions.has(v.id)) S.activeTensions.delete(v.id);
        else                            S.activeTensions.add(v.id);
        changed();
      });
      row.appendChild(chip);
    });
    home.appendChild(row);
  });

  home.appendChild(tensionOptionRows());
}
