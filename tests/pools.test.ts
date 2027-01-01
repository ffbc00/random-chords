import { describe, expect, test } from 'vitest';
import { describePool, settingsFor } from './helpers';
import fixtures from './fixtures/pools.json';

// Taken from the single-file app before it was split up: what each pool holds
// and how every entry reads. A difference here is a change the reader sees.
// The chord-type fixtures keep three roots out of twelve (C, C♯/D♭, G♯/A♭).
describe('pools read as they did in the single-file app', () => {
  test.each(Object.entries(fixtures))('%s', (name, lines) => {
    const all = describePool(settingsFor(name));
    const got = name.startsWith('random') ? all.filter(l => /^r\|(0|1|8)\|/.test(l)) : all;
    expect(got).toEqual(lines);
  });
});
