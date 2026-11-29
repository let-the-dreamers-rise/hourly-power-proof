// SPDX-License-Identifier: Apache-2.0
//
// The demo's parties and records: the PPA's hourly certificates and the
// factory's supply points. Every name says it is a demo, so nothing here can be
// mistaken for a real registry entry or a real site.

import { EnergySource, randomBytes32, type GranularCertificate } from '@hourmark/contract';
import { dayStartHour, sha256Utf8 } from '@hourmark/sdk';
import type { PpaHour } from './data.js';

export const DEMO_SUPPLY_POINT = 'DEMO-SUPPLY-POINT-0001 (synthetic)';
export const SECOND_SUPPLY_POINT = 'DEMO-SUPPLY-POINT-0002 (synthetic)';
export const DEMO_DEVICE = 'DEMO-PPA-KANTO-PV (output follows TEPCO-area solar, scaled)';

export type DemoBundle = { readonly bundleId: string; readonly certificate: GranularCertificate };

export const bundleIdFor = (date: string, hour: number): string => `DEMO-GC-${date}-${String(hour).padStart(2, '0')}00`;

/** One certificate per producing hour, issued by `issuer` to `holder`. */
export const certificatesFor = async (
  issuer: Uint8Array,
  holder: Uint8Array,
  date: string,
  hours: readonly PpaHour[],
  source: EnergySource = EnergySource.solar,
): Promise<DemoBundle[]> => {
  const start = dayStartHour(date);
  const device = await sha256Utf8(DEMO_DEVICE);
  return hours.map(({ hour, wh }) => ({
    bundleId: bundleIdFor(date, hour),
    certificate: {
      issuer,
      productionDevice: device,
      energySource: source,
      productionHour: start + BigInt(hour),
      bundleQuantityWh: wh,
      accountHolder: holder,
      bundleSecret: randomBytes32(),
    },
  }));
};

/** Pad a chunk of up to `size` certificates to the batch circuit's fixed width. */
export const padBatch = (chunk: readonly GranularCertificate[], size: number): GranularCertificate[] => {
  const first = chunk[0];
  if (!first || chunk.length > size) throw new Error(`a batch holds 1 to ${size} certificates`);
  return [...chunk, ...Array.from({ length: size - chunk.length }, () => first)];
};
