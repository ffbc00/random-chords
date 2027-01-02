import { all, byId } from '../../../ui/dom';
import { resetDisplay } from '../session';
import { S } from '../state';
import { $chordWrap, $scaleWrap, renderKeyBadge } from '../view';

const $chordTypesSection = byId('chordTypesSection');
const $scaleTypesSection = byId('scaleTypesSection');

const $rootSection        = byId('rootSection');
const $keyPracticeSection = byId('keyPracticeSection');
const $notationSection    = byId('notationSection');
const $symbolSection      = byId('symbolSection');
const $practiceModeSec    = byId('practiceModeSection');
const $chordDisplaySec    = byId('chordDisplaySection');

export function applyVisibility(): void {
  const isChord = S.mode === 'chord';
  const isKey   = isChord && S.chordMode === 'key';

  $chordWrap.style.display = isChord ? '' : 'none';
  $scaleWrap.classList.toggle('visible', !isChord);
  $practiceModeSec.style.display = isChord ? '' : 'none';
  $chordDisplaySec.style.display = isChord ? '' : 'none';

  // When chords follow a key, the key itself decides ♯/♭, so the manual choice is hidden
  $notationSection.style.display    = isKey ? 'none' : '';
  $symbolSection.style.display      = isChord ? '' : 'none';
  $rootSection.style.display        = isKey ? 'none' : '';
  $chordTypesSection.style.display  = (isChord && !isKey) ? '' : 'none';
  $keyPracticeSection.style.display = isKey ? '' : 'none';
  $scaleTypesSection.style.display  = isChord ? 'none' : '';

  byId('tabChords').classList.toggle('active', isChord);
  byId('tabScales').classList.toggle('active', !isChord);

  all('#chordModeSeg .seg-btn')
    .forEach(b => b.classList.toggle('on', b.dataset.m === S.chordMode));

  renderKeyBadge();
}

function switchMode(mode: typeof S.mode): void {
  if (S.mode === mode) return;
  S.mode = mode;
  applyVisibility();
  resetDisplay();
}

byId('tabChords').addEventListener('click', () => switchMode('chord'));
byId('tabScales').addEventListener('click', () => switchMode('scale'));

// ── Chord selection basis (by type / by function) ──
all('#chordModeSeg .seg-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const m = btn.dataset.m as typeof S.chordMode;
    if (S.chordMode === m) return;
    S.chordMode = m;
    applyVisibility();
    resetDisplay();
  });
});
