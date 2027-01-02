import { saveSettings } from '../../storage/settings';
import { startScreens } from './screens';
import { refreshPool } from './session';
import { applyI18n } from './settings/language';
import { applyVisibility } from './settings/modes';
import { setNotation } from './settings/roots';
import { applyTiming, setBpm } from './settings/timing';
import { S } from './state';
import { fitScreen } from './view';

/** Brings the app up. */
export function startPractice(): void {
  window.addEventListener('resize', fitScreen);

  setNotation(S.notation);   // draws both note grids
  setBpm(S.bpm);
  applyTiming();
  applyVisibility();
  refreshPool();
  applyI18n();   // renders chord/scale/key groups and all localized text
  startScreens();

  // Every setting is changed by a click or a slider, so looking here, after the
  // control has done its work, catches them all. Nothing is written unless
  // something changed.
  const save = () => saveSettings(S);
  document.addEventListener('click', save);
  document.addEventListener('input', save);
}
