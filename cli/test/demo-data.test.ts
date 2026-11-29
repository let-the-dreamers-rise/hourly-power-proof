// SPDX-License-Identifier: Apache-2.0
// The demo data itself is tested in @hourmark/demo; this checks the CLI's file loader.
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { DEMO_DATES, hourlySolarMwh, loadTepco } from '../src/demo/data.js';

const TEPCO = fileURLToPath(new URL('../../data/tepco/area-supply-2026-11-16_22.csv', import.meta.url));

describe('loadTepco', () => {
  it('reads the committed TEPCO extract for every demo day', () => {
    const grid = loadTepco(TEPCO);
    expect(grid).toHaveLength(DEMO_DATES.length * 48);
    for (const d of DEMO_DATES) expect(hourlySolarMwh(grid, d)).toHaveLength(24);
  });

  it('fails loudly on a missing file', () => {
    expect(() => loadTepco(`${TEPCO}.missing`)).toThrow();
  });
});
