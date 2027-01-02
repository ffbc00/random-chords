import { putText } from '../../../ui/text';
import { nm } from '../i18n';
import { refreshPool } from '../session';

interface Group { id: string; name: string; ko?: string }

interface ToggleGroupOptions<C, I> {
  itemsOf: (c: C) => I[];
  idOf: (it: I) => string;
  labelOf: (it: I) => string;
  selOf: (c: C) => Set<string>;
  openSet: Set<string>;
  rowsOf?: (c: C) => { label: string; items: I[] }[] | null;
  extraOf?: (c: C) => Node | null;
}

// Collapsible categories of chips, shared by chord types and scale types
export function renderToggleGroups<C extends Group, I>(
  container: HTMLElement, cats: C[], opts: ToggleGroupOptions<C, I>,
): void {
  const { itemsOf, idOf, labelOf, selOf, openSet, rowsOf, extraOf } = opts;
  container.innerHTML = '';

  cats.forEach(cat => {
    const items = itemsOf(cat);
    const sel   = selOf(cat);
    const rows  = rowsOf ? rowsOf(cat) : null;

    const section = document.createElement('div');
    section.className = 'cat-section';

    const header  = document.createElement('div');
    header.className = 'cat-header';
    const nameEl  = document.createElement('span');
    nameEl.className = 'cat-hname';
    nameEl.textContent = nm(cat);
    const countEl = document.createElement('span');
    countEl.className = 'cat-count';
    const chevron = document.createElement('button');
    chevron.className = 'cat-chevron';
    chevron.textContent = '\u25bc';
    header.append(nameEl, countEl, chevron);

    const body = document.createElement('div');
    body.className = 'cat-body';

    const chipFor   = new Map<string, HTMLElement>();
    const rowLabels: HTMLElement[] = [];

    function makeChip(it: I): HTMLElement {
      const id   = idOf(it);
      const chip = document.createElement('button');
      chip.className = 'type-chip' + (sel.has(id) ? ' on' : '');
      putText(chip, labelOf(it));
      chip.addEventListener('click', () => {
        if (sel.has(id)) sel.delete(id); else sel.add(id);
        chip.classList.toggle('on', sel.has(id));
        syncHeader();
        refreshPool();
      });
      chipFor.set(id, chip);
      return chip;
    }

    function setAll(group: I[], on: boolean): void {
      group.forEach(it => {
        const id = idOf(it);
        if (on) sel.add(id); else sel.delete(id);
        chipFor.get(id)!.classList.toggle('on', on);
      });
      syncHeader();
      refreshPool();
    }

    if (rows) {
      // Tensions: one row per degree, its label toggling the whole row
      rows.forEach(r => {
        const row = document.createElement('div');
        row.className = 'ten-row';
        const label = document.createElement('button');
        label.className = 'ten-label';
        label.textContent = r.label;
        label.addEventListener('click', () =>
          setAll(r.items, !r.items.every(it => sel.has(idOf(it)))));
        row.appendChild(label);
        r.items.forEach(it => row.appendChild(makeChip(it)));
        rowLabels.push(label);
        body.appendChild(row);
      });
    } else {
      items.forEach(it => body.appendChild(makeChip(it)));
    }

    const extra = extraOf && extraOf(cat);
    if (extra) body.appendChild(extra);

    header.addEventListener('click', e => {
      if (e.target === chevron) return;
      setAll(items, !items.every(it => sel.has(idOf(it))));
    });

    const isOpen = openSet.has(cat.id);
    body.classList.toggle('open', isOpen);
    chevron.classList.toggle('open', isOpen);
    chevron.addEventListener('click', e => {
      e.stopPropagation();
      const now = !openSet.has(cat.id);
      if (now) openSet.add(cat.id); else openSet.delete(cat.id);
      body.classList.toggle('open', now);
      chevron.classList.toggle('open', now);
    });

    function syncHeader(): void {
      const n = items.filter(it => sel.has(idOf(it))).length;
      countEl.textContent = `${n}/${items.length}`;
      header.className = 'cat-header' + (n === items.length ? ' all-on' : n > 0 ? ' partial' : '');
      if (rows) {
        rows.forEach((r, k) =>
          rowLabels[k].classList.toggle('on', r.items.some(it => sel.has(idOf(it)))));
      }
    }

    syncHeader();
    section.append(header, body);
    container.appendChild(section);
  });
}
