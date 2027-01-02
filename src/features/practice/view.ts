import { chordText, romanText, toneGroups } from '../../engine/labels';
import type { Drawn } from '../../engine/items';
import { poolCount } from '../../engine/pool';
import type { ChordTone } from '../../theory/chords';
import { noteName } from '../../theory/notes';
import { scaleNotes } from '../../theory/scales';
import { byId } from '../../ui/dom';
import { fitLine, putText } from '../../ui/text';
import { upcoming } from './history';
import { messages, nm, t } from './i18n';
import { S } from './state';

export const $chordWrap  = byId('chordWrap');
export const $scaleWrap  = byId('scaleWrap');
export const $current    = byId('chordCurrent');
export const $keyBadge   = byId('keyBadge');
export const $chordFunc  = byId('chordFunc');
export const $scaleRoot  = byId('scaleRoot');
export const $scaleName  = byId('scaleName');
export const $scaleNotes = byId('scaleNotes');
export const $barFill    = byId('barFill');
export const $timerLbl   = byId('timerLabel');
export const $beatDots   = byId('beatDots');
export const $barTrack   = byId('barTrack');
export const $timerNum   = byId('timerNum');
export const $poolBadge  = byId('poolBadge');
export const $panelPool  = byId('panelPool');
export const $chordNotes   = byId('chordNotes');
export const $chordDegrees = byId('chordDegrees');
export const $startBtn   = byId('startBtn');
export const $skipBtn    = byId('skipBtn');
export const $backBtn    = byId<HTMLButtonElement>('backBtn');
export const $nextPeek   = byId('nextPeek');
const $peekLabel = byId('peekLabel');
const $peekName  = byId('peekName');

// A chord name is one line. With several tensions it outruns a phone screen,
// so start at the CSS maximum and step down until it fits the wrapper.
export function fitChord(): void {
  $current.style.fontSize = '';
  const avail = $chordWrap.clientWidth;
  if (!avail) return;
  let size = parseFloat(getComputedStyle($current).fontSize);
  while (size > 24 && $current.scrollWidth > avail) {
    size -= size > 48 ? 2 : 1;
    $current.style.fontSize = size + 'px';
  }
}

/** Fits every line that shrinks to its width, once there is a width. */
export function fitScreen(): void {
  fitChord(); fitPeek();
  fitLine($chordFunc, 11); fitLine($chordNotes, 10); fitLine($chordDegrees, 10);
}

// A pair shows both halves, split by the same dash the chord line uses.
export function renderTones(c: Drawn | null): void {
  const groups = c ? toneGroups(c, S) : [];
  const line = (pick: (t: ChordTone) => string) => groups.length && groups.every(g => g.length)
    ? groups.map(g => g.map(pick).join(' \u00b7 ')).join('  \u2013  ')
    : '';
  $chordNotes.textContent   = S.showChordNotes ? line(t => t.note) : '';
  $chordDegrees.textContent = S.showDegrees    ? line(t => t.deg)  : '';
  $chordNotes.classList.toggle('on', S.showChordNotes);
  $chordDegrees.classList.toggle('on', S.showDegrees);
  fitLine($chordNotes, 10);
  fitLine($chordDegrees, 10);
}

// The new item goes up the moment it is due. A fade here used to hold it back
// by 120ms and leave it half-visible for 230ms — long enough, against a
// metronome click, to read as late.
export function renderItem(): void {
  if (S.mode === 'chord') {
    const c = S.current;
    let text = t('ready'), func = '', isPair = false;

    if (c && c.kind !== 'scale') {
      text = chordText(c, S);
      func = romanText(c, S);
      isPair = c.kind === 'pair';
    }

    putText($current, text);
    $current.classList.toggle('pair', isPair);
    fitChord();
    putText($chordFunc, (S.chordMode === 'key' && S.funcMode !== 'off') ? func : '');
    fitLine($chordFunc, 11);
    renderTones(c);
  } else {
    renderScale();
  }
}

export function renderScale(): void {
  const c = S.current;
  if (c && c.kind === 'scale') {
    $scaleRoot.textContent  = noteName(c.root, S.notation);
    $scaleName.textContent  = nm(c.scale);
    $scaleNotes.textContent = S.showNotes
      ? scaleNotes(c.scale, c.root, S.notation).join(' · ')
      : '';
  } else {
    $scaleRoot.textContent  = '';
    $scaleName.textContent  = t('ready');
    $scaleNotes.textContent = '';
  }
}

// The roman numeral under the chord, hidden when the reader asks for none
export function renderFunc(): void {
  const show = S.chordMode === 'key' && S.funcMode !== 'off' && S.current;
  putText($chordFunc, show ? romanText(S.current!, S) : '');
  fitLine($chordFunc, 11);
}

// How any item reads on one line
function peekText(c: Drawn): string {
  return c.kind === 'scale' ? noteName(c.root, S.notation) + ' ' + nm(c.scale) : chordText(c, S);
}

export function renderPeek(): void {
  const nx = upcoming();
  $nextPeek.classList.toggle('on', S.showNext);
  const show = S.showNext && !!S.current && !!nx;
  $peekLabel.textContent = show ? t('nextUp') : '';
  putText($peekName, show && nx ? peekText(nx) : '');
  fitPeek();
}

// A pair with tensions on both halves can run long, so the same
// step-down as the chord line, from a smaller ceiling.
export function fitPeek(): void {
  $peekName.style.fontSize = '';
  const avail = $nextPeek.clientWidth;
  if (!avail || !$peekName.textContent) return;
  let size = parseFloat(getComputedStyle($peekName).fontSize);
  while (size > 16 && $peekName.scrollWidth > avail) {
    size -= 1;
    $peekName.style.fontSize = size + 'px';
  }
}

export function renderBeats(): void {
  const dots = $beatDots.children;
  for (let i = 0; i < dots.length; i++) {
    dots[i].classList.toggle('lit', i === S.beat);
  }
  $beatDots.classList.toggle('idle', !S.running);
}

export function buildBeats(): void {
  $beatDots.innerHTML = '';
  for (let i = 0; i < S.beats; i++) {
    const dot = document.createElement('span');
    dot.className = 'beat-dot' + (i === 0 ? ' accent' : '');
    $beatDots.appendChild(dot);
  }
  renderBeats();
}

export function renderProgress(): void {
  if (S.timeMode === 'metro') {
    // The beat dots already say where in the bar we are; no bar to fill
    $timerNum.textContent = S.bpm + ' BPM';
    renderBeats();
    return;
  }

  const pct = ((S.interval - S.timeLeft) / S.interval * 100).toFixed(2);
  $barFill.style.width = pct + '%';

  if (S.running) {
    $timerLbl.textContent = S.mode === 'chord' ? t('nextChord') : t('nextScale');
    $timerNum.textContent = S.timeLeft.toFixed(1) + 's';
  } else if (S.current) {
    // Paused still shows what is left, so resuming is predictable
    $timerLbl.textContent = t('paused');
    $timerNum.textContent = S.timeLeft.toFixed(1) + 's';
  } else {
    $timerLbl.textContent = '—';
    $timerNum.textContent = '';
  }
}

export function renderPoolCount(): void {
  const n   = poolCount(S.pool, S.tensionProb);
  const msg = messages().poolMsg(n, S.mode === 'scale');
  $poolBadge.textContent = msg;
  $poolBadge.className   = 'pool-badge' + (n === 0 ? ' warn' : '');
  $panelPool.textContent = msg;
  $panelPool.style.color = n === 0 ? 'var(--yellow)' : '';
}

export function renderKeyBadge(): void {
  const show = S.mode === 'chord' && S.chordMode === 'key';
  $keyBadge.classList.toggle('visible', show);
  if (show) $keyBadge.textContent = messages().keyBadge(noteName(S.keyRoot, S.notation), S.keyQuality);
}

export function syncBackBtn(): void {
  $backBtn.disabled = S.idx <= 0;
}
