import { keyUsesFlats } from '../../theory/keys';
import { byId } from '../../ui/dom';
import { renderHome } from './home';
import { bindMenu, closeMenu, syncPracticeTitle } from './menu';
import { PRACTICES, currentPractice } from './practices';
import { pause, resetDisplay, start } from './session';
import { applyVisibility } from './settings/modes';
import { closePanel } from './settings/panel';
import { setNotation } from './settings/roots';
import { S } from './state';
import { fitScreen } from './view';

const $home     = byId('homeScreen');
const $practice = byId('practiceScreen');

// Home is the page the browser opens on and a practice is one step past it, so
// the phone's own back gesture leads home. Moving between practices stays on
// that one step: back never has to walk through everything visited.
const inPractice = () => history.state?.screen === 'practice';

function show(): void {
  const practice = inPractice();
  closeMenu();
  closePanel();
  if (!practice) { pause(); renderHome(); }
  $home.hidden     = practice;
  $practice.hidden = !practice;
  window.scrollTo(0, 0);
  // Text is fitted to the width it has, and a hidden screen has none
  if (practice) fitScreen();
}

function openPractice(id: string): void {
  const p = PRACTICES.find(x => x.id === id)!;
  if (p !== currentPractice()) {
    Object.assign(S, p.sets);
    // The notation is shared, but in a key the key decides it
    if (S.chordMode === 'key' && S.mode === 'chord') {
      setNotation(keyUsesFlats(S.keyRoot, S.keyQuality) ? 'flat' : 'sharp');
    }
    applyVisibility();
    resetDisplay();
    syncPracticeTitle();
  }
  if (!inPractice()) history.pushState({ screen: 'practice' }, '');
  show();
}

const goHome = () => { if (inPractice()) history.back(); };

/** Wires up getting around and shows the screen the page was left on. */
export function startScreens(): void {
  bindMenu(goHome, openPractice);
  byId('homeBtn').addEventListener('click', goHome);
  byId('continueBtn').addEventListener('click', () => { openPractice(currentPractice().id); start(); });
  byId('practiceCards').addEventListener('click', e => {
    const card = (e.target as Element).closest<HTMLElement>('[data-practice]');
    if (card) openPractice(card.dataset.practice!);
  });
  window.addEventListener('popstate', show);
  show();
}
