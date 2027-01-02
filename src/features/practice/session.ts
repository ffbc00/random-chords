import { releaseAudio } from '../../audio/click';
import { buildPool } from '../../engine/pool';
import { stepBack, stepForward } from './history';
import { t } from './i18n';
import { syncLevelChips } from './settings/level-chips';
import { S } from './state';
import { restartBar, setOnDue, startTimer, stopTimer } from './timer';
import {
  $backBtn, $chordFunc, $current, $skipBtn, $startBtn,
  fitChord, renderItem, renderPeek, renderPoolCount, renderProgress, renderScale, renderTones,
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

export function refreshPool(): void {
  S.pool = buildPool(S);
  renderPoolCount();
  syncLevelChips();
  renderPeek();
  // Auto-pause if pool empties while running
  if (S.running && !S.pool.length) {
    stopTimer();
    S.running = false;
    $startBtn.textContent = t('start');
    renderProgress();
  }
}

export function resetDisplay(): void {
  S.hist    = [];
  S.idx     = -1;
  S.current = null;
  S.next    = null;
  S.beat    = -1;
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
  renderProgress();
  renderPeek();
  syncBackBtn();
  refreshPool();
}

/** Runs on from where a pause left off, or from the top. */
export function start(): void {
  if (S.running || !S.pool.length) return;
  S.running = true;
  S.practiced = true;
  $startBtn.textContent = t('pause');
  if (!S.current) {
    S.timeLeft = S.interval;   // a fresh run starts from the top
    advance();
  }
  startTimer();
}

export function pause(): void {
  if (!S.running) return;
  stopTimer();
  releaseAudio();
  S.running = false;
  $startBtn.textContent = t('resume');
  renderProgress();
}

$startBtn.addEventListener('click', () => S.running ? pause() : start());

$backBtn.addEventListener('click', goBack);

$skipBtn.addEventListener('click', () => {
  if (!S.running) return;
  S.timeLeft = S.interval;
  renderProgress();   // the bar would otherwise hold its old place until the next tick
  advance();
  restartBar();       // the chord skipped to gets a whole bar of its own
});
