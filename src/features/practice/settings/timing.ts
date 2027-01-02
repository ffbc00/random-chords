import { HAS_AUDIO_SESSION, applyAudioSession } from '../../../audio/click';
import { all, byId } from '../../../ui/dom';
import { t } from '../i18n';
import { S } from '../state';
import { restartBar, rewindBeat, startTimer } from '../timer';
import { $barTrack, $beatDots, $timerLbl, buildBeats, renderProgress } from '../view';
import { syncLevelChips } from './level-chips';

const PRESETS = [2, 3, 4, 5, 6, 8, 10, 15, 20, 30];

const $customSec = byId<HTMLInputElement>('customSec');
if (!PRESETS.includes(S.interval)) $customSec.value = String(S.interval);
const $intervalRow = byId('intervalRow');

export function setInterval_(sec: number): void {
  S.interval = sec;
  all('#intervalRow .chip').forEach(b => b.classList.remove('on'));
  // A shorter interval must not leave more on the clock than it allows
  S.timeLeft = Math.min(S.timeLeft, sec);
  if (S.running) startTimer(); else renderProgress();
  syncLevelChips();   // the interval is part of a level, but changes no pool
}

const $secSection  = byId('secSection');
const $metroSec    = byId('metroSection');
const $bpmSlider   = byId<HTMLInputElement>('bpmSlider');
const $bpmRead     = byId('bpmRead');
const $beatsRow    = byId('beatsRow');
export const $clickBtn    = byId('clickBtn');

const BEAT_OPTIONS = [2, 3, 4, 6];
const BPM_MIN = 40, BPM_MAX = 240;

// Which half of the timing settings is on show, and which readout the timer
// row uses — a countdown in seconds, or a row of beats.
export function applyTiming(): void {
  const metro = S.timeMode === 'metro';
  $secSection.style.display = metro ? 'none' : '';
  $metroSec.style.display   = metro ? '' : 'none';
  $timerLbl.style.display   = metro ? 'none' : '';
  $barTrack.style.display   = metro ? 'none' : '';
  $beatDots.classList.toggle('on', metro);
  all('#timeModeSeg .seg-btn')
    .forEach(b => b.classList.toggle('on', (b.dataset.tm === 'metro') === metro));
  buildBeats();
  renderProgress();
}

export function setBpm(v: number): void {
  S.bpm = Math.max(BPM_MIN, Math.min(BPM_MAX, Math.round(v)));
  $bpmSlider.value   = String(S.bpm);
  $bpmRead.textContent = S.bpm + ' BPM';
  // The scheduler reads the tempo each time round, so a change lands on the
  // next beat without disturbing the bar already under way.
  renderProgress();
  syncLevelChips();   // the tempo is part of a level
}

export function renderBeatChips(): void {
  $beatsRow.innerHTML = '';
  BEAT_OPTIONS.forEach(n => {
    const chip = document.createElement('button');
    chip.className = 'chip' + (n === S.beats ? ' on' : '');
    chip.textContent = String(n);
    chip.addEventListener('click', () => {
      if (S.beats === n) return;
      S.beats = n;
      renderBeatChips();
      buildBeats();
      restartBar();     // a new metre starts a new bar
    });
    $beatsRow.appendChild(chip);
  });
}

all('#timeModeSeg .seg-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (S.timeMode === btn.dataset.tm) return;
    S.timeMode = btn.dataset.tm as typeof S.timeMode;
    rewindBeat();
    S.timeLeft = S.interval;
    applyTiming();
    if (S.running) startTimer();
    syncLevelChips();   // the level ladders are written in seconds
  });
});

$bpmSlider.addEventListener('input', () => setBpm(+$bpmSlider.value));
byId('bpmDown').addEventListener('click', () => setBpm(S.bpm - 1));
byId('bpmUp')  .addEventListener('click', () => setBpm(S.bpm + 1));

$clickBtn.addEventListener('click', () => {
  S.click = !S.click;
  $clickBtn.textContent = S.click ? t('on') : t('off');
  $clickBtn.classList.toggle('on', S.click);
});

export const $silentPlayBtn = byId('silentPlayBtn');
if (HAS_AUDIO_SESSION) {
  byId('silentPlayRow').style.display  = '';
  byId('silentPlayHint').style.display = '';
}
$silentPlayBtn.addEventListener('click', () => {
  S.silentPlay = !S.silentPlay;
  $silentPlayBtn.textContent = S.silentPlay ? t('on') : t('off');
  $silentPlayBtn.classList.toggle('on', S.silentPlay);
  applyAudioSession(S.silentPlay);
});

PRESETS.forEach(s => {
  const btn = document.createElement('button');
  btn.className = 'chip' + (s === S.interval ? ' on' : '');
  btn.dataset.sec = String(s);
  btn.textContent = s + 's';
  btn.addEventListener('click', () => {
    setInterval_(s);
    btn.classList.add('on');
    $customSec.value = '';
  });
  $intervalRow.appendChild(btn);
});

byId('applyCustom').addEventListener('click', () => {
  const val = parseFloat($customSec.value);
  if (!isNaN(val) && val >= 1 && val <= 300) {
    setInterval_(val);
  }
});

export function syncIntervalChips(): void {
  all('#intervalRow .chip')
    .forEach(b => b.classList.toggle('on', Number(b.dataset.sec) === S.interval));
}
