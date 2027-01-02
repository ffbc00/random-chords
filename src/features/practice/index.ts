import { fitLine } from '../../ui/text';
import { refreshPool } from './session';
import { applyI18n } from './settings/language';
import { applyVisibility } from './settings/modes';
import './settings/panel';
import { renderKeyRootGrid, renderNoteGrid } from './settings/roots';
import { applyTiming, setBpm } from './settings/timing';
import { S } from './state';
import { $chordDegrees, $chordFunc, $chordNotes, fitChord, fitPeek } from './view';

/** Brings the practice screen up. */
export function startPractice(): void {
  window.addEventListener('resize', () => {
    fitChord(); fitPeek();
    fitLine($chordFunc, 11); fitLine($chordNotes, 10); fitLine($chordDegrees, 10);
  });

  renderNoteGrid();
  renderKeyRootGrid();
  setBpm(S.bpm);
  applyTiming();
  applyVisibility();
  refreshPool();
  applyI18n();   // renders chord/scale/key groups and all localized text
}
