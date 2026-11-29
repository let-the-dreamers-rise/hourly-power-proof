// SPDX-License-Identifier: Apache-2.0
// The committed TEPCO extract, bundled at build time. Nothing is fetched.

import tepcoCsv from '../../../data/tepco/area-supply-2026-11-16_22.csv?raw';
import { buildStory, parseTepcoCsv, ppaShare } from '@hourmark/demo';

export const GRID = parseTepcoCsv(tepcoCsv);
export const SHARE = ppaShare(GRID);
export const STORY = buildStory(GRID);
