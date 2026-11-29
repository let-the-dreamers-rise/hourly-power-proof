// SPDX-License-Identifier: Apache-2.0
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseMeterCsv } from '@hourmark/sdk';
import {
  DEMO_DATES,
  dailyLoadKwh,
  hourlySolarMwh,
  hourlySolarShare,
  meterCsv,
  parseTepcoCsv,
  ppaHours,
  ppaShare,
  syntheticLoadKw,
  SYNTHETIC_NOTICE,
} from '../src/index.js';
import { TEPCO_CSV } from './paths.js';

const grid = parseTepcoCsv(readFileSync(TEPCO_CSV, 'utf8'));

describe('TEPCO grid data', () => {
  it('has 48 half-hours for each demo day and real solar shape', () => {
    expect(grid).toHaveLength(7 * 48);
    const noon = hourlySolarMwh(grid, '2026-11-16')[11]!;
    const midnight = hourlySolarMwh(grid, '2026-11-16')[0]!;
    expect(noon).toBeGreaterThan(10_000);
    expect(midnight).toBe(0);
    // 2026-11-17 was overcast in the Tokyo area.
    const cloudy = hourlySolarMwh(grid, '2026-11-17').reduce((a, b) => a + b, 0);
    const sunny = hourlySolarMwh(grid, '2026-11-16').reduce((a, b) => a + b, 0);
    expect(cloudy).toBeLessThan(sunny / 5);
    expect(() => hourlySolarMwh(grid, '2026-11-30')).toThrow('expected 48 TEPCO rows');
  });

  it('keeps area demand, so the solar share of each hour is known', () => {
    const share = hourlySolarShare(grid, '2026-11-16');
    expect(share[0]).toBe(0);
    expect(share[11]!).toBeGreaterThan(0.2);
    expect(share.every((s) => s >= 0 && s < 1)).toBe(true);
    expect(grid[0]!.demandMw).toBeGreaterThan(10_000);
  });
});

describe('synthetic factory', () => {
  it('is deterministic, labelled, and shaped like a two-shift plant', () => {
    expect(syntheticLoadKw('2026-11-16')).toEqual(syntheticLoadKw('2026-11-16'));
    const weekday = syntheticLoadKw('2026-11-16');
    expect(weekday[20]!).toBeGreaterThan(2000); // 10:00
    expect(weekday[24]!).toBeLessThan(weekday[20]!); // 12:00 lunch dip
    expect(weekday[4]!).toBeLessThan(700); // 02:00
    expect(syntheticLoadKw('2026-11-21')[20]!).toBeGreaterThan(2000); // Saturday shift
    expect(syntheticLoadKw('2026-11-21')[40]!).toBeLessThan(700); // Saturday evening
    expect(syntheticLoadKw('2026-11-22').every((kw) => kw < 700)).toBe(true); // Sunday
    expect(meterCsv('2026-11-16')).toContain(SYNTHETIC_NOTICE);
    expect(dailyLoadKwh('2026-11-16')).toBeGreaterThan(dailyLoadKwh('2026-11-21'));
  });

  it('exports a meter CSV the SDK parses back to the same energy', () => {
    const readings = parseMeterCsv(meterCsv('2026-11-18'), '2026-11-18');
    const total = readings.loadWh.reduce((a, b) => a + b, 0n);
    expect(Number(total)).toBeCloseTo(dailyLoadKwh('2026-11-18') * 1000, -2);
  });

  it('sizes the PPA to the week and issues at most 12 bundles a day', () => {
    const share = ppaShare(grid);
    expect(share).toBeGreaterThan(0);
    for (const d of DEMO_DATES) {
      const hours = ppaHours(grid, d, share);
      expect(hours.length).toBeLessThanOrEqual(12);
      expect(hours.every((h) => h.wh > 0n)).toBe(true);
    }
  });
});
