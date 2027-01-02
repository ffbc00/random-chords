import { chordText, romanText, toneGroups, type LabelSettings } from '../../engine/labels';
import type { Drawn, KeyChordItem } from '../../engine/items';
import { poolCount } from '../../engine/pool';
import { chart, firstPass } from '../../engine/progression';
import type { ChordTone } from '../../theory/chords';
import { noteName } from '../../theory/notes';
import { PROGRESSION_BY_ID, keyName } from '../../theory/progressions';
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

export const $chart      = byId('progChart');

// A chord in a progression is written in the key it is passing through, which
// may not be the one the ♯/♭ setting was left on.
const labelsFor = (c: Drawn): LabelSettings =>
  c.kind === 'keychord' && c.at ? { ...S, notation: c.at.pass.notation, funcMode: 'full' } : S;

const namesHidden = () => S.mode === 'prog' && S.progHideNames && S.running;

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

// A pair shows both halves, split by the same dash the chord line uses.
export function renderTones(c: Drawn | null): void {
  const groups = c && !namesHidden() ? toneGroups(c, labelsFor(c)) : [];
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
  if (S.mode !== 'scale') {
    const c = S.current;
    let text = t('ready'), func = '', isPair = false;

    if (c && c.kind !== 'scale') {
      func = romanText(c, labelsFor(c));
      text = namesHidden() ? func : chordText(c, labelsFor(c));
      if (namesHidden()) func = '';
      isPair = c.kind === 'pair';
    }

    putText($current, text);
    $current.classList.toggle('pair', isPair);
    fitChord();
    putText($chordFunc, funcShown() ? func : '');
    fitLine($chordFunc, 11);
    renderTones(c);
    renderChart();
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

const funcShown = () => S.mode === 'prog' || (S.chordMode === 'key' && S.funcMode !== 'off');

// The roman numeral under the chord, hidden when the reader asks for none
export function renderFunc(): void {
  const show = funcShown() && S.current;
  putText($chordFunc, show ? romanText(S.current!, labelsFor(S.current!)) : '');
  fitLine($chordFunc, 11);
}

// How any item reads on one line
function peekText(c: Drawn): string {
  if (c.kind === 'scale') return noteName(c.root, S.notation) + ' ' + nm(c.scale);
  return namesHidden() ? romanText(c, labelsFor(c)) : chordText(c, labelsFor(c));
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
    $timerLbl.textContent = S.mode === 'scale' ? t('nextScale') : t('nextChord');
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
  const prog = S.mode === 'prog' ? PROGRESSION_BY_ID[S.progId] : null;
  const n   = prog ? prog.bars.length : poolCount(S.pool, S.tensionProb);
  const msg = prog ? messages().progMsg(nm(prog), n) : messages().poolMsg(n, S.mode === 'scale');
  $poolBadge.textContent = msg;
  $poolBadge.className   = 'pool-badge' + (n === 0 ? ' warn' : '');
  $panelPool.textContent = msg;
  $panelPool.style.color = n === 0 ? 'var(--yellow)' : '';
}

export function renderKeyBadge(): void {
  if (S.mode === 'prog') { renderProgressionKey(); return; }
  const show = S.mode === 'chord' && S.chordMode === 'key';
  $keyBadge.classList.toggle('visible', show);
  if (show) $keyBadge.textContent = messages().keyBadge(noteName(S.keyRoot, S.notation), S.keyQuality);
}

export function syncBackBtn(): void {
  $backBtn.disabled = S.idx <= 0;
}

// ── Progression chart ─────────────────────────
// The pass on screen, or the one a run would open with
const passShown = () =>
  (S.current?.kind === 'keychord' && S.current.at?.pass) || firstPass(S, () => 0);

// Which key this is, and the one the last round leads to
function renderProgressionKey(): void {
  const { quality } = PROGRESSION_BY_ID[S.progId];
  const pass = passShown();
  const moving = S.current && pass.nextRoot !== pass.root && pass.round + 1 >= S.progRounds;
  $keyBadge.classList.add('visible');
  $keyBadge.textContent = messages().keyBadge(keyName(pass.root, quality), quality) +
    (moving ? messages().nextKey(keyName(pass.nextRoot, quality)) : '');
}

function chartCell(c: KeyChordItem, now: boolean): HTMLElement {
  const label = { ...S, notation: c.at!.pass.notation, funcMode: 'basic' } as const;
  const drawn: Drawn = { ...c, src: c, romanIdx: 0 };
  const cell  = document.createElement('div');
  cell.className = 'chart-chord' + (now ? ' now' : '');
  const name  = document.createElement('div');
  name.className = 'chart-name';
  const roman = document.createElement('div');
  roman.className = 'chart-roman';
  if (!namesHidden()) putText(name, chordText(drawn, label));
  putText(roman, romanText(drawn, label));
  cell.append(name, roman);
  return cell;
}

/** The progression bar by bar, with the chord being played lit. */
export function renderChart(): void {
  $chart.classList.toggle('visible', S.mode === 'prog');
  if (S.mode !== 'prog') return;
  renderProgressionKey();

  const step = S.current?.kind === 'keychord' ? S.current.at?.step : undefined;
  $chart.classList.toggle('names-hidden', namesHidden());
  $chart.replaceChildren();
  chart(S, passShown()).forEach((c, i) => {
    let bar = $chart.children[c.at!.bar];
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'chart-bar';
      $chart.appendChild(bar);
    }
    bar.classList.toggle('shared', c.at!.half !== 0);
    bar.appendChild(chartCell(c, i === step));
  });
  $chart.querySelectorAll<HTMLElement>('.chart-name, .chart-roman').forEach(el => fitLine(el, 8));
}
