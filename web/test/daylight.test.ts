// SPDX-License-Identifier: Apache-2.0
// The figures the story page animates must be the figures the circuit computes.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildStory } from '@hourmark/demo';
import { describe, expect, it } from 'vitest';
import {
  dayFigures,
  hourAtAngle,
  hourOfDayShare,
  runningHourlyBps,
  scaleWh,
  weekFigures,
  weekHourShares,
} from '../src/lib/daylight';
import { proofItems, runStats } from '../src/lib/proofs';
import type { DeploymentRecord } from '../src/data/evidence';
import { grid } from './grid';

const story = buildStory(grid);
const preview = JSON.parse(
  readFileSync(resolve(process.cwd(), '..', 'deployments', 'preview.json'), 'utf8'),
) as DeploymentRecord;

describe('weekFigures', () => {
  it('reproduces the story at the modelled contract size', () => {
    const week = weekFigures(story.days);
    expect(week.volumeBps).toBe(story.volumeBps);
    expect(week.hourlyBps).toBe(story.hourlyBps);
    week.days.forEach((d, i) => {
      expect(d.matchBps).toBe(story.days[i]!.match.matchBps);
      expect(BigInt(d.fullHours)).toBe(story.days[i]!.match.fullHours);
    });
  });

  it('matches the claim accepted on Midnight Preview for Monday', () => {
    const monday = dayFigures(story.days[0]!);
    expect(monday.matchBps).toBe(BigInt(preview.claims[0]!.matchBps));
    expect(monday.fullHours).toBe(preview.claims[0]!.fullHours);
  });

  it('raises volume in step with the contract, but not the hourly figure', () => {
    const triple = weekFigures(story.days, 3000);
    expect(Number(triple.volumeBps)).toBeGreaterThan(29_900);
    expect(triple.hourlyBps).toBeGreaterThan(story.hourlyBps);
    expect(triple.hourlyBps).toBeLessThan(10_000n);
    const none = weekFigures(story.days, 0);
    expect(none.volumeBps).toBe(0n);
    expect(none.hourlyBps).toBe(0n);
  });

  it('never matches more than the load in an hour', () => {
    const big = dayFigures(story.days[0]!, 10_000);
    big.matchedWh.forEach((m, h) => expect(m <= story.days[0]!.loadWh[h]!).toBe(true));
    expect(big.fullHours).toBeGreaterThan(7);
  });
});

describe('scaleWh', () => {
  it('scales in thousandths and rounds the multiplier', () => {
    expect(scaleWh(2000n, 1000)).toBe(2000n);
    expect(scaleWh(2000n, 1500)).toBe(3000n);
    expect(scaleWh(2000n, 333.4)).toBe(666n);
  });
});

describe('ring figures', () => {
  it('ends the running hourly figure at the week figure', () => {
    const running = runningHourlyBps(story.days);
    expect(running).toHaveLength(24);
    expect(running[23]).toBe(story.hourlyBps);
    expect(running[0]).toBe(0n);
  });

  it('gives each hour of the day a share between 0 and 1, dark at night', () => {
    const shares = hourOfDayShare(story.days);
    expect(shares).toHaveLength(24);
    shares.forEach((s) => expect(s >= 0 && s <= 1).toBe(true));
    expect(shares[2]).toBe(0);
    expect(shares[11]).toBeGreaterThan(0.5);
  });

  it('lays out 168 hourly cells for the week', () => {
    const cells = weekHourShares(story.days);
    expect(cells).toHaveLength(168);
    expect(cells.every((c) => c >= 0 && c <= 1)).toBe(true);
  });

  it('reads the hour under a point on the ring, midnight at the top', () => {
    expect(hourAtAngle(0, -10)).toBe(0);
    expect(hourAtAngle(10, 0)).toBe(6);
    expect(hourAtAngle(0, 10)).toBe(12);
    expect(hourAtAngle(-10, 0)).toBe(18);
    expect(hourAtAngle(-1, -10)).toBe(0);
  });

  it('returns 0 for an hour with no load', () => {
    const empty = { loadWh: Array<bigint>(24).fill(0n), certificateWh: Array<bigint>(24).fill(0n) };
    expect(hourOfDayShare([empty]).every((s) => s === 0)).toBe(true);
    expect(dayFigures(empty).matchBps).toBe(0n);
  });
});

describe('proofs', () => {
  it('names every Preview transaction step and counts the run', () => {
    const items = proofItems(preview);
    expect(items).toHaveLength(10);
    expect(items[0]).toMatchObject({ step: 'Deploy contract', block: 286087 });
    expect(items.some((i) => i.step === 'Claim day')).toBe(true);
    const stats = runStats(preview);
    expect(stats).toMatchObject({ transactions: 10, claims: 2, nullifiers: 48 });
    expect(stats.firstClaim?.matchBps).toBe(4478);
  });

  it('falls back to the circuit name for an unknown step', () => {
    const record = { ...preview, transactions: [{ ...preview.transactions[0]!, circuit: 'futureCircuit' }], claims: [] };
    expect(proofItems(record)[0]!.step).toBe('futureCircuit');
    expect(runStats(record).firstClaim).toBeUndefined();
  });
});
