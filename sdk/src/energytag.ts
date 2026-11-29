// SPDX-License-Identifier: Apache-2.0
//
// Adapter from a registry's granular certificate (GC) bundle record to the
// contract's GranularCertificate. Field names are modelled on the attributes
// in the EnergyTag GC Scheme Standard; amounts are in Wh and each bundle covers
// exactly one production hour, which is what hourly matching needs.

import { z } from 'zod';
import { EnergySource, type GranularCertificate, type HeldCertificate } from '@hourmark/contract';
import { fromHex, sha256Utf8, toHex } from './codec.js';
import { describeZod, HourmarkInputError } from './errors.js';
import { hourIndexFromDate, MS_PER_HOUR } from './time.js';

export const ENERGY_SOURCES = [
  'solar',
  'wind',
  'hydro',
  'geothermal',
  'biomass',
  'nuclear',
  'gas',
  'coal',
  'oil',
  'other',
] as const;

export type EnergySourceName = (typeof ENERGY_SOURCES)[number];

export const RENEWABLE_SOURCES: readonly EnergySourceName[] = ['solar', 'wind', 'hydro', 'geothermal', 'biomass'];

export const energySourceFromName = (name: EnergySourceName): EnergySource => EnergySource[name];

export const energySourceName = (source: EnergySource): EnergySourceName => {
  const name = EnergySource[source] as EnergySourceName | undefined;
  if (!name) throw new HourmarkInputError(`unknown energy source ${source}`);
  return name;
};

const MAX_UINT32 = 2 ** 32 - 1;
const hex32 = z.string().regex(/^(0x)?[0-9a-fA-F]{64}$/, 'expected 32 bytes as hex');

export const gcBundleSchema = z
  .object({
    certificate_bundle_id: z.string().min(1).max(128),
    issuing_body: hex32,
    production_device: z.object({
      device_id: z.string().min(1).max(128),
      energy_source: z.enum(ENERGY_SOURCES),
      technology: z.string().max(64).optional(),
      grid_area: z.string().max(64).optional(),
    }),
    production_starting_interval: z.string().datetime({ offset: true }),
    production_ending_interval: z.string().datetime({ offset: true }),
    bundle_quantity_wh: z.number().int().positive().max(MAX_UINT32),
    account_holder: hex32,
    bundle_secret: hex32,
    tree_index: z.number().int().nonnegative().optional(),
  })
  .strict();

export type GcBundleRecord = z.infer<typeof gcBundleSchema>;

export type ImportedCertificate = HeldCertificate & { readonly bundleId: string };

/** Validate one bundle record and turn it into what the contract consumes. */
export const importGcBundle = async (input: unknown, fallbackIndex?: bigint): Promise<ImportedCertificate> => {
  const parsed = gcBundleSchema.safeParse(input);
  if (!parsed.success) throw new HourmarkInputError(describeZod(parsed.error), 'gc bundle');
  const r = parsed.data;
  const start = new Date(r.production_starting_interval);
  const end = new Date(r.production_ending_interval);
  if (end.getTime() - start.getTime() !== MS_PER_HOUR) {
    throw new HourmarkInputError('a bundle must cover exactly one hour', r.certificate_bundle_id);
  }
  const treeIndex = r.tree_index !== undefined ? BigInt(r.tree_index) : fallbackIndex;
  if (treeIndex === undefined) {
    throw new HourmarkInputError('missing tree_index (reported by the issuer at issuance)', r.certificate_bundle_id);
  }
  const certificate: GranularCertificate = {
    issuer: fromHex(r.issuing_body, 32, 'issuing_body'),
    productionDevice: await sha256Utf8(r.production_device.device_id),
    energySource: energySourceFromName(r.production_device.energy_source),
    productionHour: hourIndexFromDate(start),
    bundleQuantityWh: BigInt(r.bundle_quantity_wh),
    accountHolder: fromHex(r.account_holder, 32, 'account_holder'),
    bundleSecret: fromHex(r.bundle_secret, 32, 'bundle_secret'),
  };
  return { bundleId: r.certificate_bundle_id, certificate, treeIndex };
};

/** The inverse, for issuers exporting what they issued. Device ID is kept as given. */
export const exportGcBundle = (
  held: HeldCertificate,
  meta: { bundleId: string; deviceId: string; technology?: string; gridArea?: string },
): GcBundleRecord => {
  const gc = held.certificate;
  const start = new Date(Number(gc.productionHour) * MS_PER_HOUR);
  const end = new Date(start.getTime() + MS_PER_HOUR);
  return {
    certificate_bundle_id: meta.bundleId,
    issuing_body: toHex(gc.issuer),
    production_device: {
      device_id: meta.deviceId,
      energy_source: energySourceName(gc.energySource),
      ...(meta.technology ? { technology: meta.technology } : {}),
      ...(meta.gridArea ? { grid_area: meta.gridArea } : {}),
    },
    production_starting_interval: start.toISOString(),
    production_ending_interval: end.toISOString(),
    bundle_quantity_wh: Number(gc.bundleQuantityWh),
    account_holder: toHex(gc.accountHolder),
    bundle_secret: toHex(gc.bundleSecret),
    tree_index: Number(held.treeIndex),
  };
};
