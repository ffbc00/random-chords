import { keyUsesFlats } from '../../../theory/keys';
import { FLAT, SHARP, type Notation } from '../../../theory/notes';
import { byId } from '../../../ui/dom';
import { refreshPool, resetDisplay } from '../session';
import { S } from '../state';
import { renderItem, renderKeyBadge } from '../view';

// ── Notation ──────────────────────────────────
const $notSharp = byId('notSharp');
const $notFlat  = byId('notFlat');

export function setNotation(not: Notation): void {
  S.notation = not;
  $notSharp.classList.toggle('on', not === 'sharp');
  $notFlat.classList.toggle('on',  not === 'flat');
  if (S.current) renderItem();
  renderKeyBadge();
  renderNoteGrid();
  renderKeyRootGrid();
}

$notSharp.addEventListener('click', () => setNotation('sharp'));
$notFlat.addEventListener('click',  () => setNotation('flat'));

// ── Root notes ────────────────────────────────
const $noteGrid = byId('noteGrid');

export function renderNoteGrid(): void {
  $noteGrid.innerHTML = '';
  const names = S.notation === 'flat' ? FLAT : SHARP;
  SHARP.forEach((_, idx) => {
    const btn = document.createElement('button');
    btn.className = 'note-btn' + (S.activeRoots.has(idx) ? ' on' : '');
    btn.textContent = names[idx];
    btn.addEventListener('click', () => {
      if (S.activeRoots.has(idx)) { S.activeRoots.delete(idx); btn.classList.remove('on'); }
      else                         { S.activeRoots.add(idx);    btn.classList.add('on');    }
      refreshPool();
    });
    $noteGrid.appendChild(btn);
  });
}

byId('allRoots').addEventListener('click', () => {
  S.activeRoots = new Set([...Array(12).keys()]);
  refreshPool();
  renderNoteGrid();
});

byId('noRoots').addEventListener('click', () => {
  S.activeRoots = new Set();
  refreshPool();
  renderNoteGrid();
});

// ── Key ───────────────────────────────────────
const $keyRootGrid = byId('keyRootGrid');

export function renderKeyRootGrid(): void {
  $keyRootGrid.innerHTML = '';
  SHARP.forEach((_, idx) => {
    const btn = document.createElement('button');
    btn.className = 'note-btn' + (S.keyRoot === idx ? ' key-on' : '');
    // Each key is labelled with its own spelling, not the currently active
    // notation — E♭ major is always E♭, never D♯.
    btn.textContent = keyUsesFlats(idx, S.keyQuality) ? FLAT[idx] : SHARP[idx];
    btn.addEventListener('click', () => {
      S.keyRoot = idx;
      setNotation(keyUsesFlats(idx, S.keyQuality) ? 'flat' : 'sharp');
      renderKeyRootGrid();
      renderKeyBadge();
      resetDisplay();
    });
    $keyRootGrid.appendChild(btn);
  });
}
