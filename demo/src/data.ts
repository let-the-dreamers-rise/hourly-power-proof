// SPDX-License-Identifier: Apache-2.0
//
// Demo data. The grid side is real: TEPCO Power Grid's published Tokyo-area
// solar output for 2026-11-16..22 (data/tepco). The factory side is SYNTHETIC:
// an invented two-shift auto-parts plant, generated here deterministically.
// Certificate quantities model a hypothetical solar PPA whose output follows
// the real TEPCO-area solar curve, sized so the week's certificate volume
// equals the week's consumption (what annual or volumetric matching would
// call "100% renewable").
//
// No file or network access here, so the browser and the CLI share it.

export const DEMO_DATES = ['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20', '2026-11-21', '2026-11-22'] as const;
export type DemoDate = (typeof DEMO_DATES)[number];

export const SYNTHETIC_NOTICE =
  'SYNTHETIC factory load generated for the Hourmark demo; not measured data from any real site.';

export const TEPCO_SOURCE = {
  publisher: 'TEPCO Power Grid, Inc.',
  dataset: 'Area supply-demand results (eria_jukyu_202611_03.csv)',
  url: 'https://www.tepco.co.jp/forecast/html/area_jukyu-j.html',
  file: 'https://www.tepco.co.jp/forecast/html/images/eria_jukyu_202611_03.csv',
  units: 'MW, average over each 30-minute interval',
  retrieved: '2026-11-26',
} as const;

export type GridHalfHour = { readonly date: string; readonly time: string; readonly demandMw: number; readonly solarMw: number };

/** Parse data/tepco/area-supply-*.csv (MW average per 30 minutes). */
export const parseTepcoCsv = (text: string): GridHalfHour[] =>
  text
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith('#') && !l.startsWith('date,'))
    .map((l) => {
      const [date, time, demand, solar] = l.split(',');
      const [y, m, d] = (date ?? '').split('/');
      return {
        date: `${y}-${(m ?? '').padStart(2, '0')}-${(d ?? '').padStart(2, '0')}`,
        time: time ?? '',
        demandMw: Number(demand),
        solarMw: Number(solar),
      };
    });

const dayRows = (rows: readonly GridHalfHour[], date: string): readonly GridHalfHour[] => {
  const day = rows.filter((r) => r.date === date);
  if (day.length !== 48) throw new Error(`expected 48 TEPCO rows for ${date}, found ${day.length}`);
  return day;
};

/** Hourly area solar energy in MWh: mean of the two half-hour MW averages. */
export const hourlySolarMwh = (rows: readonly GridHalfHour[], date: string): number[] => {
  const day = dayRows(rows, date);
  return Array.from({ length: 24 }, (_, h) => (day[2 * h]!.solarMw + day[2 * h + 1]!.solarMw) / 2);
};

/** Solar share of area demand for each hour, 0..1. */
export const hourlySolarShare = (rows: readonly GridHalfHour[], date: string): number[] => {
  const day = dayRows(rows, date);
  return Array.from({ length: 24 }, (_, h) => {
    const solar = day[2 * h]!.solarMw + day[2 * h + 1]!.solarMw;
    const demand = day[2 * h]!.demandMw + day[2 * h + 1]!.demandMw;
    return demand > 0 ? solar / demand : 0;
  });
};

// Deterministic PRNG so the synthetic data is reproducible (mulberry32).
const prng = (seed: number) => {
  let state = seed;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const weekday = (date: string): number => new Date(`${date}T00:00:00Z`).getUTCDay();

const BASE_KW = 620;
const SHIFT_KW = 1900;
const LUNCH_KW = 1450;
const SATURDAY_KW = 1700;

const shiftKw = (dow: number, hour: number): number => {
  if (dow >= 1 && dow <= 5) {
    if (hour < 6 || hour >= 22) return 0;
    return hour >= 12 && hour < 13 ? LUNCH_KW : SHIFT_KW;
  }
  return dow === 6 && hour >= 8 && hour < 17 ? SATURDAY_KW : 0;
};

/**
 * SYNTHETIC plant load in kW for each half hour of a day.
 * Weekdays: two shifts 06:00-22:00 with a lunch dip. Saturday: one shift
 * 08:00-17:00. Sunday: base load only (maintenance).
 */
export const syntheticLoadKw = (date: string): number[] => {
  const rand = prng(Number(date.replaceAll('-', '')));
  const dow = weekday(date);
  return Array.from({ length: 48 }, (_, i) => {
    const noise = 1 + (rand() - 0.5) * 0.06;
    return Math.round((BASE_KW + shiftKw(dow, i / 2)) * noise);
  });
};

/** 48-row meter CSV (kWh per 30 minutes), the format a Japanese smart meter exports. */
export const meterCsv = (date: string): string => {
  const kw = syntheticLoadKw(date);
  const start = Date.parse(`${date}T00:00:00+09:00`);
  const rows = kw.map((p, i) => `${new Date(start + i * 1_800_000).toISOString()},${(p / 2).toFixed(1)}`);
  return [`# ${SYNTHETIC_NOTICE}`, `# Local day ${date} (JST), 30-minute intervals, kWh.`, 'interval_start,kwh', ...rows].join('\n') + '\n';
};

export const dailyLoadKwh = (date: string): number => syntheticLoadKw(date).reduce((a, p) => a + p / 2, 0);

/** PPA share of TEPCO-area solar such that week volume == week consumption. */
export const ppaShare = (rows: readonly GridHalfHour[]): number => {
  const loadMwh = DEMO_DATES.reduce((a, d) => a + dailyLoadKwh(d) / 1000, 0);
  const solarMwh = DEMO_DATES.reduce((a, d) => a + hourlySolarMwh(rows, d).reduce((x, y) => x + y, 0), 0);
  return loadMwh / solarMwh;
};

export type PpaHour = { readonly hour: number; readonly wh: bigint };

/** Certificate quantities for one day: hours with output only, in whole Wh. */
export const ppaHours = (rows: readonly GridHalfHour[], date: string, share: number): PpaHour[] =>
  hourlySolarMwh(rows, date)
    .map((mwh, hour) => ({ hour, wh: BigInt(Math.round(mwh * share * 1_000_000)) }))
    .filter((h) => h.wh > 0n);
