import { releaseAudio } from '../../audio/click';
import { buildPool } from '../../engine/pool';
import { stepBack, stepForward } from './history';
import { t } from './i18n';
import { syncLevelChips } from './settings/level-chips';
import { S } from './state';
import { restartBar, rewindBeat, setOnDue, startTimer, stopTimer } from './timer';
import {
  $backBtn, $chordFunc, $current, $skipBtn, $startBtn,
  fitChord, renderChart, renderItem, renderPeek, renderPoolCount, renderProgress, renderScale, renderTones,
  syncBackBtn,
} from './view';

function advance(): void {
  if (!stepForward()) return;
  renderItem();
  renderPeek();
  syncBackBtn();
}
setOnDue(advance);

function goBack(): void {
  if (!stepBack()) return;
  S.timeLeft = S.interval;
  restartBar();
  renderProgress();
  renderItem();
  renderPeek();
  syncBackBtn();
}

// Only a pool can run dry; a progression always has its chords
const nothingToShow = () => S.mode !== 'prog' && !S.pool.length;

export function refreshPool(): void {
  S.pool = buildPool(S);
  if (S.mode === 'prog') S.next = null;   // laid out afresh from the settings as they are now
  renderPoolCount();
  syncLevelChips();
  renderPeek();
  // Auto-pause if pool empties while running
  if (S.running && nothingToShow()) {
    stopTimer();
    S.running = false;
    $startBtn.textContent = t('start');
    renderProgress();
  }
}

// Hidden chord names come back while the run is paused, to check against
function renderNames(): void {
  if (S.mode !== 'prog' || !S.progHideNames) return;
  renderItem();
  renderPeek();
}

export function resetDisplay(): void {
  S.hist    = [];
  S.idx     = -1;
  S.current = null;
  S.next    = null;
  rewindBeat();
  stopTimer();
  releaseAudio();
  S.running = false;
  S.timeLeft = S.interval;
  $startBtn.textContent = t('start');
  $current.textContent    = t('ready');
  $current.classList.remove('pair');
  fitChord();
  $chordFunc.textContent  = '';
  renderTones(null);
  renderScale();
  renderChart();
  renderProgress();
  renderPeek();
  syncBackBtn();
  refreshPool();
}

$startBtn.addEventListener('click', () => {
  if (S.running) {
    stopTimer();
    releaseAudio();
    S.running = false;
    $startBtn.textContent = t('resume');
    renderProgress();
    renderNames();
  } else {
    if (nothingToShow()) return;
    S.running = true;
    $startBtn.textContent = t('pause');
    if (!S.current) {
      S.timeLeft = S.interval;   // a fresh run starts from the top
      advance();
    }
    startTimer();
    renderNames();
  }
});

$backBtn.addEventListener('click', goBack);

$skipBtn.addEventListener('click', () => {
  if (!S.running) return;
  S.timeLeft = S.interval;
  renderProgress();   // the bar would otherwise hold its old place until the next tick
  advance();
  restartBar();       // the chord skipped to gets a whole bar of its own
});
