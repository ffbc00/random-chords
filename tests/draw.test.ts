import { expect, test } from 'vitest';
import { TensionBag, draw } from '../src/engine/draw';
import { buildPool } from '../src/engine/pool';
import { settings } from './helpers';

const ctx = (tensionProb: number, rng = Math.random) => ({ bag: new TensionBag(), tensionProb, rng });

test('the bag holds the tension rate over every four draws', () => {
  for (const [prob, hits] of [[25, 1], [50, 2], [75, 3], [100, 4]]) {
    const bag = new TensionBag();
    for (let round = 0; round < 20; round++) {
      const four = [0, 1, 2, 3].map(() => bag.take(prob, Math.random));
      expect(four.filter(Boolean)).toHaveLength(hits);
    }
  }
});

test('the same chord never comes twice in a row while there is a choice', () => {
  const pool = buildPool(settings({ activeRoots: new Set([0]), activeTypes: new Set(['maj', 'min']) }));
  const c = ctx(50);
  let prev = draw(pool, undefined, c)!;
  for (let i = 0; i < 50; i++) {
    const next = draw(pool, prev.uid, c)!;
    expect(next.uid).not.toBe(prev.uid);
    prev = next;
  }
});

test('a pool of one repeats, and an empty pool gives nothing', () => {
  const one = buildPool(settings({ activeRoots: new Set([0]), activeTypes: new Set(['maj']) }));
  expect(draw(one, one[0].uid, ctx(50))!.uid).toBe(one[0].uid);
  expect(draw([], undefined, ctx(50))).toBeNull();
});

test('drawing leaves the pool entry untouched', () => {
  const pool = buildPool(settings({ activeTypes: new Set(['dom7']) }));
  const d = draw(pool, undefined, ctx(100))!;
  expect(d.kind === 'chord' && d.tensions!.length).toBeTruthy();
  expect(pool.every(p => !('tensions' in p))).toBe(true);
});
