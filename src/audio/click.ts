let actx: AudioContext | null = null;

// iOS only lets a page make sound after a touch, so the context is built on
// the first press of Start and woken again whenever it has been suspended.
export function audio(silentPlay: boolean): AudioContext | null {
  const Ctx = window.AudioContext || (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  applyAudioSession(silentPlay);
  // WebKit can leave a context 'interrupted' once its audio session has been
  // let go, and resume() does not reliably bring it back. A fresh one, made
  // inside the tap that starts the metronome, always runs.
  if (actx && ((actx.state as string) === 'interrupted' || actx.state === 'closed')) {
    try { actx.close(); } catch (e) {}
    actx = null;
  }
  if (!actx) actx = new Ctx();
  // 'suspended' is not the only state that is not running; anything else gets
  // woken as well
  if (actx.state !== 'running') actx.resume();
  return actx;
}

// Safari files Web Audio under 'ambient': it mixes with other apps' music but
// falls silent when the phone's ring switch is on mute. 'playback' is how a
// video plays — heard through the switch, at the price of pausing other music,
// as a video would. The reader chooses. Only Safari has the Audio Session API;
// elsewhere this does nothing, and the setting is not shown.
const session = (navigator as { audioSession?: { type: string } }).audioSession;
export const HAS_AUDIO_SESSION = !!(session && 'type' in session);

export function applyAudioSession(silentPlay: boolean): void {
  if (!session || !HAS_AUDIO_SESSION) return;
  try { session.type = silentPlay ? 'playback' : 'ambient'; } catch (e) {}
}

export function playClick(when: number, accent: boolean): void {
  if (!actx) return;
  // Peaks of full scale. Sine clicks read quietly on a phone speaker, so they
  // run near the top; the off-beats sit at 60% of the downbeat.
  const peak = accent ? 0.8 : 0.48;
  const osc  = actx.createOscillator();
  const gain = actx.createGain();
  osc.frequency.value = accent ? 1000 : 750;
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(peak, when + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.05);
  osc.connect(gain).connect(actx.destination);
  osc.start(when);
  osc.stop(when + 0.06);
}

// A running context keeps the audio session claimed; letting it rest while
// nothing sounds hands the speaker back, so music paused elsewhere can resume.
// Called only on the way to silence. stopTimer() used to do it, but every start
// runs stopTimer() first, and in Safari a suspend still settling outlasts the
// start's check for a sleeping context — the metronome then started on a
// clock that was about to freeze.
export function releaseAudio(): void {
  if (actx && actx.state === 'running') actx.suspend();
}
