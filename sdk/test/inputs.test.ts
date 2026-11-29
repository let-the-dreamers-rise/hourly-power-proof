// SPDX-License-Identifier: Apache-2.0
import { describe, expect, it } from 'vitest';
import { EnergySource } from '@hourmark/contract';
import {
  buildMeterDay,
  bytesEqual,
  dateFromHourIndex,
  dayStartHour,
  energySourceName,
  exportGcBundle,
  formatBps,
  fromHex,
  hourIndexFromDate,
  importGcBundle,
  kwhToWh,
  localDate,
  parseMeterCsv,
  parseTagged,
  pseudonym,
  stringifyTagged,
  toHex,
  HourmarkInputError,
  newIdentity,
  identityFromHex,
} from '../src/index.js';
import { factory, halfHourCsv, issuer } from './helpers.js';

describe('codec', () => {
  it('round-trips hex and tagged JSON', () => {
    const bytes = new Uint8Array([0, 1, 254, 255]);
    expect(toHex(bytes)).toBe('0001feff');
    expect(fromHex('0x0001feff')).toEqual(bytes);
    const value = { n: 2n ** 70n, b: bytes, list: [1n, { inner: bytes }], s: 'x' };
    expect(parseTagged(stringifyTagged(value))).toEqual(value);
    expect(bytesEqual(bytes, new Uint8Array([0, 1, 254, 255]))).toBe(true);
    expect(bytesEqual(bytes, new Uint8Array([0, 1]))).toBe(false);
  });

  it('rejects bad hex with the field name', () => {
    expect(() => fromHex('zz', undefined, 'issuer')).toThrow('issuer: not a hex string');
    expect(() => fromHex('00', 32, 'issuer')).toThrow('expected 32 bytes, got 1');
  });
});

describe('time', () => {
  it('maps a JST calendar day to its first UTC hour', () => {
    const start = dayStartHour('2026-11-20');
    expect(start).toBe(BigInt(Date.UTC(2026, 10, 19, 15) / 3_600_000));
    expect(localDate(start)).toBe('2026-11-20');
    expect(dayStartHour('2026-11-20', 0)).toBe(start + 9n);
    expect(hourIndexFromDate(dateFromHourIndex(start))).toBe(start);
  });

  it('rejects malformed dates and off-hour times', () => {
    expect(() => dayStartHour('20-11-2026')).toThrow(HourmarkInputError);
    expect(() => hourIndexFromDate(new Date('2026-11-20T00:30:00Z'))).toThrow('not on an hour boundary');
    expect(() => hourIndexFromDate(new Date('nope'))).toThrow('invalid date');
  });
});

describe('meter CSV', () => {
  it('parses kWh exactly', () => {
    expect(kwhToWh('812.5')).toBe(812_500n);
    expect(kwhToWh('0.001')).toBe(1n);
    expect(kwhToWh('42')).toBe(42_000n);
    expect(() => kwhToWh('1.2345')).toThrow('at most 3 decimals');
    expect(() => kwhToWh('-1')).toThrow(HourmarkInputError);
  });

  it('folds 48 half-hour readings into 24 hours', () => {
    const readings = parseMeterCsv(halfHourCsv(), '2026-11-20');
    expect(readings.intervalMinutes).toBe(30);
    expect(readings.loadWh).toHaveLength(24);
    expect(readings.loadWh[0]).toBe(380_250n);
    expect(readings.loadWh[9]).toBe(1_625_000n);
  });

  it('accepts 24 hourly Wh rows with comments and CRLF', () => {
    const start = Date.UTC(2026, 10, 19, 15);
    const rows = Array.from({ length: 24 }, (_, h) => `${new Date(start + h * 3_600_000).toISOString()},${1000 + h}`);
    const text = ['# exported by meter gateway', 'interval_start,wh', ...rows].join('\r\n');
    const readings = parseMeterCsv(text, '2026-11-20');
    expect(readings.intervalMinutes).toBe(60);
    expect(readings.loadWh[23]).toBe(1023n);
  });

  it('rejects gaps, wrong counts, bad headers and bad values', () => {
    const lines = halfHourCsv().split('\n');
    expect(() => parseMeterCsv(lines.slice(0, 30).join('\n'), '2026-11-20')).toThrow('expected 24 hourly or 48');
    const gap = [...lines];
    gap[5] = gap[5]!.replace(/T\d\d:\d\d/, 'T23:59');
    expect(() => parseMeterCsv(gap.join('\n'), '2026-11-20')).toThrow('row 6: expected interval');
    expect(() => parseMeterCsv('time,kwh\n', '2026-11-20')).toThrow('header must have');
    expect(() => parseMeterCsv('', '2026-11-20')).toThrow('empty');
    const bad = [...lines];
    bad[3] = `${bad[3]!.split(',')[0]},abc`;
    expect(() => parseMeterCsv(bad.join('\n'), '2026-11-20')).toThrow('row 4');
    expect(() => parseMeterCsv(halfHourCsv(), '2026-11-21')).toThrow('row 2: expected interval');
    const start = Date.UTC(2026, 10, 19, 15);
    const wh = ['interval_start,wh', ...Array.from({ length: 24 }, (_, h) => `${new Date(start + h * 3_600_000).toISOString()},1.5`)];
    expect(() => parseMeterCsv(wh.join('\n'), '2026-11-20')).toThrow('not a whole number of Wh');
  });

  it('builds a hiding meter-day with a hashed supply point', async () => {
    const readings = parseMeterCsv(halfHourCsv(), '2026-11-20');
    const a = await buildMeterDay(readings, factory.publicKey, '03-0011-2233-4455-6677-8899');
    const b = await buildMeterDay(readings, factory.publicKey, '03-0011-2233-4455-6677-8899');
    expect(a.meteringPoint).toEqual(b.meteringPoint);
    expect(a.salt).not.toEqual(b.salt);
    await expect(buildMeterDay({ ...readings, loadWh: [1n] }, factory.publicKey, 'x')).rejects.toThrow('need 24');
  });
});

describe('EnergyTag GC bundle adapter', () => {
  const record = () => ({
    certificate_bundle_id: 'JP-GC-2026-11-20-0900-0001',
    issuing_body: toHex(issuer.publicKey),
    production_device: { device_id: 'JP-CHIBA-PV-0042', energy_source: 'solar' as const, technology: 'photovoltaic' },
    production_starting_interval: '2026-11-20T09:00:00+09:00',
    production_ending_interval: '2026-11-20T10:00:00+09:00',
    bundle_quantity_wh: 1_250_000,
    account_holder: toHex(factory.publicKey),
    bundle_secret: 'ab'.repeat(32),
    tree_index: 7,
  });

  it('imports a one-hour bundle', async () => {
    const imported = await importGcBundle(record());
    expect(imported.bundleId).toBe('JP-GC-2026-11-20-0900-0001');
    expect(imported.treeIndex).toBe(7n);
    expect(imported.certificate.energySource).toBe(EnergySource.solar);
    expect(imported.certificate.productionHour).toBe(dayStartHour('2026-11-20') + 9n);
    expect(imported.certificate.bundleQuantityWh).toBe(1_250_000n);
  });

  it('exports what it imports', async () => {
    const imported = await importGcBundle(record());
    const again = exportGcBundle(imported, { bundleId: imported.bundleId, deviceId: 'JP-CHIBA-PV-0042', technology: 'photovoltaic' });
    const reimported = await importGcBundle(again);
    expect(reimported.certificate).toEqual(imported.certificate);
    expect(energySourceName(EnergySource.wind)).toBe('wind');
  });

  it('rejects bundles that are not exactly one hour, lack an index, or are malformed', async () => {
    await expect(importGcBundle({ ...record(), production_ending_interval: '2026-11-20T11:00:00+09:00' })).rejects.toThrow('exactly one hour');
    const { tree_index: _drop, ...noIndex } = record();
    await expect(importGcBundle(noIndex)).rejects.toThrow('missing tree_index');
    await expect(importGcBundle(noIndex, 3n)).resolves.toMatchObject({ treeIndex: 3n });
    await expect(importGcBundle({ ...record(), bundle_quantity_wh: 0 })).rejects.toThrow('bundle_quantity_wh');
    await expect(importGcBundle({ ...record(), extra: 1 })).rejects.toThrow(HourmarkInputError);
    expect(() => energySourceName(99 as EnergySource)).toThrow('unknown energy source');
  });
});

describe('identities', () => {
  it('derive stable public keys and pseudonyms', () => {
    const id = newIdentity();
    expect(identityFromHex(toHex(id.secretKey)).publicKey).toEqual(id.publicKey);
    expect(pseudonym(id.publicKey)).toMatch(/^F-[0-9A-F]{6}$/);
    expect(formatBps(8642n)).toBe('86.42%');
    expect(formatBps(5n)).toBe('0.05%');
  });
});
