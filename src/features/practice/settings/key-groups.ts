import {
  KEY_GROUPS, KEY_TABLES, MINOR_FLAVORS, isPairDef, itemsFor, keyUsesFlats,
  type KeyItem, type Quality, type Voicing,
} from '../../../theory/keys';
import { styleRoman } from '../../../theory/symbols';
import { all, byId } from '../../../ui/dom';
import { putText } from '../../../ui/text';
import { nm, t } from '../i18n';
import { refreshPool, resetDisplay } from '../session';
import { S } from '../state';
import { renderKeyBadge } from '../view';
import { renderKeyTensions } from './chord-types';
import { setNotation } from './roots';

const $keyGroupGrid = byId('keyGroupGrid');
const openGroups    = new Set<string>(['diatonic']);

function syncKeyQuality(): void {
  all('#keyQualSeg .seg-btn')
    .forEach(b => b.classList.toggle('on', b.dataset.q === S.keyQuality));
}

all('#keyQualSeg .seg-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const q = btn.dataset.q as Quality;
    if (S.keyQuality === q) return;
    S.keyQuality = q;
    setNotation(keyUsesFlats(S.keyRoot, q) ? 'flat' : 'sharp');
    renderKeyGroups();
    renderKeyBadge();
    resetDisplay();
  });
});

// Chips normally carry a fixed roman numeral. Minor diatonic entries are
// labelled from the active voicing instead, so survivors of the dedup above
// stay tellable apart (i7 vs i(M7), vii°7 vs viiø7).
function itemLabel(it: KeyItem): string {
  if (isPairDef(it) || !it.flavor) return styleRoman(it.label, S.chordStyle);
  if ((S.voicing.has('sev') || S.voicing.has('ten')) && it.sev) return styleRoman(it.sev[1], S.chordStyle);
  return styleRoman(it.tri ? it.tri[1] : it.label, S.chordStyle);
}

export function syncVoicing(): void {
  all('#voicingRow .chip').forEach(b => {
    b.classList.toggle('on', S.voicing.has(b.dataset.v as Voicing));
  });
}

// Independent toggles, but tensions have nothing to sit on without a 7th, so
// the two travel together: Tensions brings 7ths in, and dropping 7ths takes
// Tensions with it. At least one shape stays on.
all('#voicingRow .chip').forEach(btn => {
  btn.addEventListener('click', () => {
    const v    = btn.dataset.v as Voicing;
    const next = new Set(S.voicing);
    if (next.has(v)) {
      next.delete(v);
      if (v === 'sev') next.delete('ten');
    } else {
      next.add(v);
      if (v === 'ten') next.add('sev');
    }
    if (!next.size) return;
    S.voicing = next;
    syncVoicing();
    renderKeyTensions();
    // Voicing feeds the dedup and the chip labels, so redraw the whole list
    renderKeyGroups();
    refreshPool();
  });
});

function makeSeg<V extends string>(
  options: [V, string][], current: V, onPick: (v: V) => void,
): HTMLElement {
  const seg = document.createElement('div');
  seg.className = 'seg';
  options.forEach(([val, label]) => {
    const b = document.createElement('button');
    b.className = 'seg-btn' + (val === current ? ' on' : '');
    b.textContent = label;
    b.addEventListener('click', () => {
      seg.querySelectorAll('.seg-btn').forEach(x => x.classList.toggle('on', x === b));
      onPick(val);
    });
    seg.appendChild(b);
  });
  return seg;
}

function subRow(labelText: string, node: Node): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'sub-row';
  const lb = document.createElement('span');
  lb.className = 'sub-label';
  lb.textContent = labelText;
  wrap.appendChild(lb);
  wrap.appendChild(node);
  return wrap;
}

export function renderKeyGroups(): void {
  syncKeyQuality();
  $keyGroupGrid.innerHTML = '';

  KEY_GROUPS.forEach(g => {
    const items = itemsFor(g.id, S);
    const sel   = S.keySel[S.keyQuality][g.id];

    const section = document.createElement('div');
    section.className = 'cat-section';

    const header  = document.createElement('div');
    header.className = 'cat-header';
    const nameEl  = document.createElement('span');
    nameEl.className = 'cat-hname';
    nameEl.textContent = nm(g);
    const countEl = document.createElement('span');
    countEl.className = 'cat-count';
    const chevron = document.createElement('button');
    chevron.className = 'cat-chevron';
    chevron.textContent = '▼';
    header.append(nameEl, countEl, chevron);

    const body = document.createElement('div');
    body.className = 'cat-body';

    // Minor diatonic: scale-flavor filter
    if (g.id === 'diatonic' && S.keyQuality === 'minor') {
      const row = document.createElement('div');
      row.className = 'flavor-row';
      MINOR_FLAVORS.forEach(f => {
        const c = document.createElement('button');
        c.className = 'flavor-chip' + (S.minorFlavors.has(f.id) ? ' on' : '');
        c.textContent = nm(f);
        c.addEventListener('click', () => {
          if (S.minorFlavors.has(f.id)) {
            if (S.minorFlavors.size === 1) return;   // keep at least one
            S.minorFlavors.delete(f.id);
          } else {
            // A newly revealed scale joins in the group's current on/off state,
            // rather than restoring whatever it happened to hold while hidden.
            const visible = itemsFor(g.id, S);
            const allOn   = visible.length > 0 && visible.every(it => sel.has(it.id));
            S.minorFlavors.add(f.id);
            KEY_TABLES.minor.diatonic
              .filter(it => !isPairDef(it) && it.flavor === f.id)
              .forEach(it => allOn ? sel.add(it.id) : sel.delete(it.id));
          }
          renderKeyGroups();
          refreshPool();
        });
        row.appendChild(c);
      });
      body.appendChild(subRow(t('scaleRow'), row));
    }

    // Related II–V: pair vs separate
    if (g.pair) {
      body.appendChild(subRow(t('display'), makeSeg(
        [['pair', t('asPair')], ['separate', t('separate')]],
        S.pairMode,
        v => { S.pairMode = v; refreshPool(); }
      )));
    }

    const chips = items.map(it => {
      const chip = document.createElement('button');
      chip.className = 'type-chip' + (sel.has(it.id) ? ' on' : '');
      putText(chip, itemLabel(it));
      chip.addEventListener('click', () => {
        if (sel.has(it.id)) sel.delete(it.id);
        else                sel.add(it.id);
        chip.classList.toggle('on', sel.has(it.id));
        syncHeader();
        refreshPool();
      });
      body.appendChild(chip);
      return chip;
    });

    header.addEventListener('click', e => {
      if (e.target === chevron) return;
      const allOn = items.every(it => sel.has(it.id));
      items.forEach((it, i) => {
        if (allOn) { sel.delete(it.id); chips[i].classList.remove('on'); }
        else       { sel.add(it.id);    chips[i].classList.add('on');    }
      });
      syncHeader();
      refreshPool();
    });

    const isOpen = openGroups.has(g.id);
    body.classList.toggle('open', isOpen);
    chevron.classList.toggle('open', isOpen);
    chevron.addEventListener('click', e => {
      e.stopPropagation();
      const nowOpen = !openGroups.has(g.id);
      if (nowOpen) openGroups.add(g.id); else openGroups.delete(g.id);
      body.classList.toggle('open', nowOpen);
      chevron.classList.toggle('open', nowOpen);
    });

    function syncHeader() {
      const n = items.filter(it => sel.has(it.id)).length;
      countEl.textContent = `${n}/${items.length}`;
      header.className = 'cat-header' + (n === items.length && n > 0 ? ' all-on' : n > 0 ? ' partial' : '');
    }

    syncHeader();
    section.append(header, body);
    $keyGroupGrid.appendChild(section);
  });
}
