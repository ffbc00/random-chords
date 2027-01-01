import { audio, playClick, releaseAudio } from '../../audio/click';
import { S } from './state';
import { renderBeats, renderProgress } from './view';

// setInterval drifts and fires late, which a countdown can absorb but a
// metronome cannot. So the clicks are placed on the audio clock ahead of time
// and the screen follows them, rather than the other way round.
const LOOKAHEAD = 0.12;   // seconds of clicks placed in advance
const SCHED_MS  = 25;     // how often the scheduler tops them up

let clock: AudioContext | null = null;

// What happens when a chord's time is up. The session sets it, so the clock
// does not need to know what it is moving along.
let onDue: () => void = () => {};
export function setOnDue(fn: () => void): void { onDue = fn; }

const secPerBeat = () => 60 / S.bpm;

// Runs the clock from wherever it stands. Callers that want a full interval
// set it themselves, so resuming keeps the time left at the pause.
export function startTimer(): void {
  stopTimer();
  if (S.timeMode === 'metro') startMetro(); else startCountdown();
  renderProgress();
}

function startCountdown(): void {
  releaseAudio();     // the countdown makes no sound
  S.tick = window.setInterval(() => {
    S.timeLeft = Math.max(0, S.timeLeft - 0.1);
    if (S.timeLeft <= 0) {
      S.timeLeft = S.interval;
      onDue();
    }
    renderProgress();
  }, 100);
}

// Picks up on the beat after the one left lit, so a pause keeps its place in
// the bar: stop on beat 3 of 4 and the fourth beat is still owed.
function startMetro(): void {
  const a = audio(S.silentPlay);
  if (!a) return;
  clock = a;
  S.schedBeat = (S.beat + 1) % S.beats;
  S.nextTime  = a.currentTime + 0.1;
  S.beatQ     = [];
  schedule();
  S.tick = window.setInterval(schedule, SCHED_MS);
  S.raf  = requestAnimationFrame(followBeats);
}

function schedule(): void {
  if (!clock) return;
  while (S.nextTime < clock.currentTime + LOOKAHEAD) {
    if (S.click) playClick(S.nextTime, S.schedBeat === 0);
    S.beatQ.push({ beat: S.schedBeat, time: S.nextTime });
    S.nextTime += secPerBeat();
    S.schedBeat = (S.schedBeat + 1) % S.beats;
  }
}

// The screen lags the scheduler by design: a beat lights when its click is
// actually heard, not when it was queued. A downbeat brings the next chord,
// except the very first one — that bar belongs to the chord already up.
// Last check on the audio clock: if it has stood still for half a second while
// the metronome is meant to be running, something stopped the context under
// us, and it is asked to run again.
let clockSeen = 0, clockSeenAt = 0;

function followBeats(): void {
  if (!clock) return;
  const now = clock.currentTime;
  if (now !== clockSeen) { clockSeen = now; clockSeenAt = performance.now(); }
  else if (performance.now() - clockSeenAt > 500) { clock.resume(); clockSeenAt = performance.now(); }

  while (S.beatQ.length && S.beatQ[0].time <= now) {
    const q = S.beatQ.shift()!;
    const first = S.beat < 0;
    S.beat = q.beat;
    if (q.beat === 0 && !first) onDue();
    renderBeats();
  }
  S.raf = requestAnimationFrame(followBeats);
}

export function stopTimer(): void {
  clearInterval(S.tick);
  S.tick = 0;
  cancelAnimationFrame(S.raf);
  S.raf = 0;
  S.beatQ = [];
}

// A fresh bar for a chord that did not arrive on its own — Skip, Back, or a
// change of tempo or metre.
export function restartBar(): void {
  S.beat = -1;
  if (S.timeMode === 'metro' && S.running) startTimer();
  else renderProgress();
}
