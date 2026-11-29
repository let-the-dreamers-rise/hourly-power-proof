// SPDX-License-Identifier: Apache-2.0
//
// The demo data lives in @hourmark/demo so the browser demo uses the same
// numbers. This module adds the one Node-only piece: reading the TEPCO file.

import { readFileSync } from 'node:fs';
import { parseTepcoCsv, type GridHalfHour } from '@hourmark/demo';

export * from '@hourmark/demo';

export const loadTepco = (path: string): GridHalfHour[] => parseTepcoCsv(readFileSync(path, 'utf8'));
