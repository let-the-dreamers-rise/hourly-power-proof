// SPDX-License-Identifier: Apache-2.0
// The committed TEPCO extract, read from disk. Tests run from the web package.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseTepcoCsv, ppaShare } from '@hourmark/demo';

const TEPCO_CSV = resolve(process.cwd(), '..', 'data', 'tepco', 'area-supply-2026-11-16_22.csv');

export const grid = parseTepcoCsv(readFileSync(TEPCO_CSV, 'utf8'));
export const share = ppaShare(grid);
