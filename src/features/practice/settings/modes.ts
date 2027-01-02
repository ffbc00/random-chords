import { byId } from '../../../ui/dom';
import { S } from '../state';
import { $chordWrap, $scaleWrap, renderKeyBadge } from '../view';

const $chordTypesSection = byId('chordTypesSection');
const $scaleTypesSection = byId('scaleTypesSection');

const $rootSection        = byId('rootSection');
const $keyPracticeSection = byId('keyPracticeSection');
const $notationSection    = byId('notationSection');
const $chordDisplaySec    = byId('chordDisplaySection');

/** Shows the parts of the practice screen and its options that the practice up uses. */
export function applyVisibility(): void {
  const isChord = S.mode === 'chord';
  const isKey   = isChord && S.chordMode === 'key';

  $chordWrap.style.display = isChord ? '' : 'none';
  $scaleWrap.classList.toggle('visible', !isChord);
  $chordDisplaySec.style.display = isChord ? '' : 'none';

  // When chords follow a key, the key itself decides ♯/♭, so the manual choice is hidden
  $notationSection.style.display    = isKey ? 'none' : '';
  $rootSection.style.display        = isKey ? 'none' : '';
  $chordTypesSection.style.display  = (isChord && !isKey) ? '' : 'none';
  $keyPracticeSection.style.display = isKey ? '' : 'none';
  $scaleTypesSection.style.display  = isChord ? 'none' : '';

  renderKeyBadge();
}
