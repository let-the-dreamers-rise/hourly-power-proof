// SPDX-License-Identifier: Apache-2.0
//
// An auditor receives the audit package from the factory it is auditing, so
// the file is untrusted input. Every field is checked here, with its bounds,
// before anything is hashed or compared against the ledger.
//
// Bigints are read from {"$bigint":"12"}, and also from a plain decimal string:
// packages written by earlier CLI builds look like that, because testkit-js
// patches BigInt.prototype.toJSON.

import { z } from 'zod';
import type { EnergySource } from '@hourmark/contract';
import { fromHex, toHex } from './codec.js';
import { describeZod, HourmarkInputError } from './errors.js';

export const MAX_AUDIT_PACKAGE_BYTES = 1_000_000;
/** One certificate per hour of the day at most. */
export const MAX_AUDIT_CERTIFICATES = 24;

const UINT32_LIMIT = 2n ** 32n;
/** The contract's trees have depth 16. */
const TREE_LEAVES = 2n ** 16n;
const ENERGY_SOURCE_MAX = 9;
const FIELD = 'audit package';

const decimal = z.string().regex(/^(0|[1-9][0-9]{0,30})$/, 'expected a non-negative integer');

const unwrapBigint = (v: unknown): unknown => {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return v;
  const keys = Object.keys(v);
  return keys.length === 1 && keys[0] === '$bigint' ? (v as { $bigint: unknown }).$bigint : v;
};

const uintBelow = (limit: bigint) =>
  z.preprocess(
    unwrapBigint,
    decimal.transform((s) => BigInt(s)).refine((n) => n < limit, { message: `must be below ${limit}` }),
  );

const bytes32 = z
  .object({ $bytes: z.string().regex(/^[0-9a-fA-F]{64}$/, 'expected 32 bytes as hex') })
  .strict()
  .transform((o) => fromHex(o.$bytes, 32));

const hex32 = z
  .string()
  .regex(/^[0-9a-fA-F]{64}$/, 'expected 32 bytes as hex')
  .transform((s) => s.toLowerCase());

const certificateSchema = z
  .object({
    issuer: bytes32,
    productionDevice: bytes32,
    energySource: z
      .number()
      .int()
      .min(0)
      .max(ENERGY_SOURCE_MAX)
      .transform((n) => n as EnergySource),
    productionHour: uintBelow(UINT32_LIMIT),
    bundleQuantityWh: uintBelow(UINT32_LIMIT),
    accountHolder: bytes32,
    bundleSecret: bytes32,
  })
  .strict();

const heldSchema = z
  .object({
    bundleId: z.string().min(1).max(128).optional(),
    certificate: certificateSchema,
    treeIndex: uintBelow(TREE_LEAVES),
  })
  .strict();

const meterDaySchema = z
  .object({
    meteringPoint: bytes32,
    accountHolder: bytes32,
    startHour: uintBelow(UINT32_LIMIT),
    loadWh: z.array(uintBelow(UINT32_LIMIT)).length(24),
    salt: bytes32,
  })
  .strict();

export const auditPackageSchema = z
  .object({
    version: z.literal(1),
    contractAddress: hex32,
    claimId: hex32,
    meterDay: meterDaySchema,
    meterDayIndex: uintBelow(TREE_LEAVES),
    certificates: z
      .array(heldSchema)
      .max(MAX_AUDIT_CERTIFICATES)
      .superRefine((certs, ctx) => {
        // A certificate listed twice would share a nullifier and a tree index.
        const indexes = new Set(certs.map((c) => c.treeIndex));
        const secrets = new Set(certs.map((c) => toHex(c.certificate.bundleSecret)));
        if (indexes.size !== certs.length) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'a tree index appears twice' });
        if (secrets.size !== certs.length) ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'a certificate appears twice' });
      }),
  })
  .strict();

export type ParsedAuditPackage = z.infer<typeof auditPackageSchema>;

/** Parse and validate an audit package file. Throws HourmarkInputError naming the field. */
export const readAuditPackage = (text: string): ParsedAuditPackage => {
  if (text.length > MAX_AUDIT_PACKAGE_BYTES) {
    throw new HourmarkInputError(`larger than ${MAX_AUDIT_PACKAGE_BYTES} bytes`, FIELD);
  }
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new HourmarkInputError('not valid JSON', FIELD);
  }
  const parsed = auditPackageSchema.safeParse(raw);
  if (!parsed.success) throw new HourmarkInputError(describeZod(parsed.error), FIELD);
  return parsed.data;
};
