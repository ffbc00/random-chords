import { TensionBag, draw } from '../../engine/draw';
import type { Drawn } from '../../engine/items';
import { nextInProgression } from '../../engine/progression';
import { S } from './state';

// How many steps back the Back button reaches; the history holds one more
// entry than that, for the chord on screen. Each entry is a shallow copy of a
// pool item — around 100 bytes — so what bounds this is how far a reader can
// usefully retrace, not memory.
const HISTORY = 10;

const bag = new TensionBag();

// The next item is drawn before it is needed so it can be previewed. A pool
// rebuild can leave a stale one behind, so check it still belongs.
// The pre-drawn item sits past the end of the history, so it avoids the newest
// entry — the one it will follow — rather than whatever is on screen now.
function ensureNext(): void {
  const ctx = { bag, tensionProb: S.tensionProb, rng: Math.random };
  const last = S.hist[S.hist.length - 1];
  if (S.mode === 'prog') {
    S.next ??= nextInProgression(last, S, ctx);
    return;
  }
  if (!S.pool.length) { S.next = null; return; }
  if (!S.next || !S.pool.includes(S.next.src)) {
    S.next = draw(S.pool, last?.uid, ctx);
  }
}

// What comes next: the following entry while the reader is back inside the
// history, and the pre-drawn item once they are at its end.
export function upcoming(): Drawn | null {
  if (S.idx >= 0 && S.idx < S.hist.length - 1) return S.hist[S.idx + 1];
  ensureNext();
  return S.next;
}

/** Moves to what comes next. False when there is nothing to show. */
export function stepForward(): boolean {
  if (S.idx < S.hist.length - 1) {
    S.idx++;                      // retracing: the history already knows this one
  } else {
    ensureNext();
    if (!S.next) return false;
    S.hist.push(S.next);
    S.next = null;
    if (S.hist.length > HISTORY + 1) S.hist.shift();
    S.idx = S.hist.length - 1;
  }
  S.current = S.hist[S.idx];
  return true;
}

// Walking back through what was shown, the way a browser's back button does.
// Each entry is the chord as it appeared — same reading, same tensions — and
// going forward again retraces it exactly until the end, where fresh ones
// start coming out.
export function stepBack(): boolean {
  if (S.idx <= 0) return false;
  S.idx--;
  S.current = S.hist[S.idx];
  return true;
}
