import type { Tension } from '../theory/chords';
import type { Drawn, PoolItem } from './items';

/** A source of numbers in [0, 1), so a run can be replayed from a seed later. */
export type Rng = () => number;

// Whether tensions land is drawn from a shuffled bag rather than flipped coin
// by coin. Independent flips hold the rate only in the long run: at 25% they
// leave a dozen plain chords in a row often enough to read as "never", then
// three coloured ones in a row as "always". A bag of four holding exactly one
// hit keeps the rate true over every short stretch as well, while the shuffle
// keeps the order unpredictable. It refills, reshuffled, when it runs out, and
// again whenever the setting it was filled for has moved.
const BAG_SIZE = 4;

export class TensionBag {
  private left: boolean[] = [];        // what is left of the current bag
  private filledFor: number | null = null;   // the probability it was filled for

  take(prob: number, rng: Rng): boolean {
    if (!this.left.length || this.filledFor !== prob) {
      const hits = Math.round(BAG_SIZE * prob / 100);
      const bag  = Array.from({ length: BAG_SIZE }, (_, i) => i < hits);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      this.left      = bag;
      this.filledFor = prob;
    }
    return this.left.pop()!;
  }
}

export interface DrawContext { bag: TensionBag; tensionProb: number; rng: Rng }

// Tensions are a colour on a 7th rather than a chord of their own, so the pool
// carries the possibilities and each draw takes one decision out of the bag.
function rollTensions(pool: Tension[][], ctx: DrawContext): Tension[] {
  if (!pool.length) return [];
  if (!ctx.bag.take(ctx.tensionProb, ctx.rng)) return [];
  return pool[Math.floor(ctx.rng() * pool.length)];
}

// The pool says what an entry can be; resolving fixes what it is this time —
// which reading to show and which tensions landed. The answer is a copy, so
// the entry stays neutral and two draws of it never overwrite each other.
export function resolve(item: PoolItem, ctx: DrawContext): Drawn {
  if (item.kind === 'scale') return { ...item, src: item, romanIdx: 0 };
  if (item.kind === 'chord') {
    return { ...item, src: item, romanIdx: 0, tensions: rollTensions(item.pool, ctx) };
  }
  const romanIdx = item.romans.length > 1 ? Math.floor(ctx.rng() * item.romans.length) : 0;
  if (item.kind === 'pair') {
    const a = { ...item.a, tensions: rollTensions(item.a.pool, ctx) };
    const b = { ...item.b, tensions: rollTensions(item.b.pool, ctx) };
    return { ...item, src: item, romanIdx, a, b };
  }
  return { ...item, src: item, romanIdx, tensions: rollTensions(item.pool, ctx) };
}

/** One item at random, never the one named by `avoidUid` when there is a choice. */
export function draw(pool: PoolItem[], avoidUid: string | undefined, ctx: DrawContext): Drawn | null {
  if (!pool.length) return null;
  let candidates = pool;
  if (avoidUid && pool.length > 1) {
    candidates = pool.filter(c => c.uid !== avoidUid);
    if (!candidates.length) candidates = pool;
  }
  return resolve(candidates[Math.floor(ctx.rng() * candidates.length)], ctx);
}
