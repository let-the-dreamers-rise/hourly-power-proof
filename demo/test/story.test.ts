// SPDX-License-Identifier: Apache-2.0
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EnergySource, pureCircuits } from '@hourmark/contract';
import { dayStartHour } from '@hourmark/sdk';
import { bundleIdFor, buildStory, certificatesFor, padBatch, parseTepcoCsv, ppaHours, ppaShare } from '../src/index.js';
import { TEPCO_CSV } from './paths.js';

const grid = parseTepcoCsv(readFileSync(TEPCO_CSV, 'utf8'));

describe('the demo story', () => {
  it('is volume matched over the week but far from it hour by hour', () => {
    const story = buildStory(grid);
    expect(Number(story.volumeBps)).toBeGreaterThan(9_900);
    expect(Number(story.volumeBps)).toBeLessThan(10_100);
    expect(Number(story.hourlyBps)).toBeLessThan(6_000);
    const sunny = story.days.find((d) => d.date === '2026-11-16')!.match.matchBps;
    const cloudy = story.days.find((d) => d.date === '2026-11-17')!.match.matchBps;
    expect(cloudy).toBeLessThan(sunny / 3n);
    expect(story.days).toHaveLength(7);
    expect(story.days[0]!.certificateWh[0]).toBe(0n);
  });
});

describe('demo certificates', () => {
  const issuer = pureCircuits.publicKey(new Uint8Array(32).fill(1));
  const holder = pureCircuits.publicKey(new Uint8Array(32).fill(2));

  it('names every bundle as a demo and puts each in its own hour', async () => {
    const date = '2026-11-16';
    const hours = ppaHours(grid, date, ppaShare(grid));
    const bundles = await certificatesFor(issuer, holder, date, hours);
    expect(bundles).toHaveLength(hours.length);
    expect(bundles[0]!.bundleId).toBe(bundleIdFor(date, hours[0]!.hour));
    expect(bundles[0]!.bundleId.startsWith('DEMO-GC-2026-11-16-')).toBe(true);
    const start = dayStartHour(date);
    bundles.forEach((b, i) => {
      expect(b.certificate.productionHour).toBe(start + BigInt(hours[i]!.hour));
      expect(b.certificate.energySource).toBe(EnergySource.solar);
    });
    const secrets = new Set(bundles.map((b) => Buffer.from(b.certificate.bundleSecret).toString('hex')));
    expect(secrets.size).toBe(bundles.length);
    const gas = await certificatesFor(issuer, holder, date, hours.slice(0, 1), EnergySource.gas);
    expect(gas[0]!.certificate.energySource).toBe(EnergySource.gas);
  });

  it('pads a batch to the circuit width and refuses empty or oversized ones', async () => {
    const bundles = await certificatesFor(issuer, holder, '2026-11-16', [{ hour: 10, wh: 5n }]);
    const padded = padBatch([bundles[0]!.certificate], 12);
    expect(padded).toHaveLength(12);
    expect(padded[11]).toBe(bundles[0]!.certificate);
    expect(() => padBatch([], 12)).toThrow('1 to 12');
    expect(() => padBatch(padded, 11)).toThrow('1 to 11');
  });
});
