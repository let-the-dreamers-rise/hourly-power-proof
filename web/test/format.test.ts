// SPDX-License-Identifier: Apache-2.0
import { describe, expect, it } from 'vitest';
import { bpsToPercent, clockTime, dayLabel, formatEnergy, formatMs, hourLabel, longDayLabel, shortHex, toMwh } from '../src/lib/format';
import { routeFromHash, sectionFromHash } from '../src/lib/route';

describe('format', () => {
  it('shows energy in MWh at or above 1 MWh and kWh below', () => {
    expect(formatEnergy(2_412_345n)).toBe('2.41 MWh');
    expect(formatEnergy(1_000_000n)).toBe('1.00 MWh');
    expect(formatEnergy(812_400n)).toBe('812 kWh');
    expect(toMwh(500_000n)).toBe(0.5);
  });

  it('labels hours and days without local time zone drift', () => {
    expect(hourLabel(0)).toBe('00:00');
    expect(hourLabel(17)).toBe('17:00');
    expect(dayLabel('2026-11-16')).toBe('Mon 16 Nov');
    expect(longDayLabel('2026-11-22')).toBe('Sunday 22 November 2026');
    expect(() => dayLabel('not-a-date')).toThrow('not a date');
  });

  it('shortens hex from bytes or strings', () => {
    expect(shortHex(new Uint8Array([0xab, 0xcd, 0xef, 0x01, 0x23, 0x45]), 6)).toBe('abcdef…');
    expect(shortHex('0x1234', 10)).toBe('1234');
    expect(shortHex('deadbeefcafe', 4)).toBe('dead…');
  });

  it('formats timings, clock times and basis points', () => {
    expect(clockTime(new Date(2026, 10, 26, 9, 5, 7).getTime())).toBe('09:05:07');
    expect(formatMs(0.2)).toBe('1 ms');
    expect(formatMs(142.4)).toBe('142 ms');
    expect(formatMs(60_400)).toBe('60.4 s');
    expect(bpsToPercent(4478n)).toBe(44.78);
  });
});

describe('route', () => {
  it('maps hashes to the two pages and plain fragments to sections', () => {
    expect(routeFromHash('#/demo')).toBe('demo');
    expect(routeFromHash('#/demo?step=2')).toBe('demo');
    expect(routeFromHash('')).toBe('home');
    expect(routeFromHash('#evidence')).toBe('home');
    expect(sectionFromHash('#evidence')).toBe('evidence');
    expect(sectionFromHash('#/demo')).toBeNull();
    expect(sectionFromHash('#')).toBeNull();
  });
});
