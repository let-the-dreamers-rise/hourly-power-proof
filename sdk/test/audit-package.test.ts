// SPDX-License-Identifier: Apache-2.0
// An audit package comes from the factory, so the auditor treats it as
// untrusted input: every field is checked before anything is hashed.
import { describe, expect, it } from 'vitest';
import { EnergySource } from '@hourmark/contract';
import {
  AUDIT_PACKAGE_VERSION,
  HourmarkInputError,
  parseAuditPackage,
  serializeAuditPackage,
  stringifyTagged,
  toHex,
  type AuditPackage,
} from '../src/index.js';

const bytes = (fill: number) => new Uint8Array(32).fill(fill);

const samplePackage = (): AuditPackage => ({
  version: AUDIT_PACKAGE_VERSION,
  contractAddress: 'ab'.repeat(32),
  claimId: 'cd'.repeat(32),
  meterDay: {
    meteringPoint: bytes(1),
    accountHolder: bytes(2),
    startHour: 498_543n,
    loadWh: Array.from({ length: 24 }, (_, h) => BigInt(600_000 + h)),
    salt: bytes(3),
  },
  meterDayIndex: 0n,
  certificates: [
    {
      certificate: {
        issuer: bytes(4),
        productionDevice: bytes(5),
        energySource: EnergySource.solar,
        productionHour: 498_549n,
        bundleQuantityWh: 46_146n,
        accountHolder: bytes(2),
        bundleSecret: bytes(6),
      },
      treeIndex: 1n,
    },
  ],
});

/** Run with BigInt.prototype.toJSON patched the way testkit-js patches it. */
const withPatchedBigInt = <T>(run: () => T): T => {
  const proto = BigInt.prototype as { toJSON?: () => string };
  const before = Object.getOwnPropertyDescriptor(proto, 'toJSON');
  Object.defineProperty(proto, 'toJSON', {
    configurable: true,
    writable: true,
    value(this: bigint) {
      return this.toString();
    },
  });
  try {
    return run();
  } finally {
    if (before) Object.defineProperty(proto, 'toJSON', before);
    else delete proto.toJSON;
  }
};

/** The shape the CLI wrote before the fix: bigints as plain decimal strings. */
const legacyJson = (pkg: AuditPackage): string =>
  JSON.stringify(pkg, (_key, v: unknown) => {
    if (typeof v === 'bigint') return v.toString();
    if (v instanceof Uint8Array) return { $bytes: toHex(v) };
    return v;
  });

const asJson = (pkg: AuditPackage) => JSON.parse(serializeAuditPackage(pkg)) as Record<string, unknown>;

const errorOf = (text: string): HourmarkInputError => {
  try {
    parseAuditPackage(text);
  } catch (error) {
    if (error instanceof HourmarkInputError) return error;
    throw error;
  }
  throw new Error('expected the package to be refused');
};

describe('audit package files', () => {
  it('round-trips a package exactly', () => {
    const pkg = samplePackage();
    expect(parseAuditPackage(serializeAuditPackage(pkg))).toEqual(pkg);
  });

  it('tags bigints even when a library has patched BigInt.prototype.toJSON', () => {
    const text = withPatchedBigInt(() => stringifyTagged({ n: 7n, list: [8n] }));
    expect(JSON.parse(text)).toEqual({ n: { $bigint: '7' }, list: [{ $bigint: '8' }] });
    const pkg = samplePackage();
    expect(parseAuditPackage(withPatchedBigInt(() => serializeAuditPackage(pkg)))).toEqual(pkg);
  });

  it('tags Node buffers as bytes, not as Buffer JSON', () => {
    expect(JSON.parse(stringifyTagged({ b: Buffer.from([1, 2]) }))).toEqual({ b: { $bytes: '0102' } });
  });

  it('reads packages written while bigints were serialized as plain strings', () => {
    const pkg = samplePackage();
    expect(parseAuditPackage(legacyJson(pkg))).toEqual(pkg);
  });

  it('keeps the registry bundle id when the package carries one', () => {
    const json = asJson(samplePackage());
    const [first] = json.certificates as Record<string, unknown>[];
    const parsed = parseAuditPackage(JSON.stringify({ ...json, certificates: [{ bundleId: 'GC-1', ...first }] }));
    expect(parsed.certificates[0]).toMatchObject({ bundleId: 'GC-1', treeIndex: 1n });
  });

  it('refuses malformed packages and names the field', () => {
    const json = asJson(samplePackage());
    const md = json.meterDay as Record<string, unknown>;
    const loads = md.loadWh as unknown[];
    const [cert] = json.certificates as Record<string, unknown>[];
    const gc = cert!.certificate as Record<string, unknown>;
    const variant = (patch: Record<string, unknown>) => JSON.stringify({ ...json, ...patch });
    const withMeterDay = (patch: Record<string, unknown>) => variant({ meterDay: { ...md, ...patch } });
    const withCert = (patch: Record<string, unknown>) =>
      variant({ certificates: [{ ...cert, certificate: { ...gc, ...patch } }] });

    const cases: readonly (readonly [string, string])[] = [
      ['{not json', 'not valid JSON'],
      [variant({ version: 2 }), 'version'],
      [variant({ claimId: 'zz' }), 'claimId'],
      [variant({ contractAddress: 'ab'.repeat(31) }), 'contractAddress'],
      [withMeterDay({ meteringPoint: { $bytes: '01'.repeat(31) } }), 'meterDay.meteringPoint'],
      [withMeterDay({ loadWh: loads.slice(1) }), 'meterDay.loadWh'],
      [withMeterDay({ loadWh: ['-1', ...loads.slice(1)] }), 'meterDay.loadWh.0'],
      [withMeterDay({ loadWh: ['1.5', ...loads.slice(1)] }), 'meterDay.loadWh.0'],
      [withMeterDay({ loadWh: [{ $bigint: String(2 ** 32) }, ...loads.slice(1)] }), 'meterDay.loadWh.0'],
      [withMeterDay({ startHour: 12 }), 'meterDay.startHour'],
      [variant({ meterDayIndex: { $bigint: '65536' } }), 'meterDayIndex'],
      [withCert({ energySource: 10 }), 'certificates.0.certificate.energySource'],
      [withCert({ productionHour: { $bigint: '1', extra: true } }), 'certificates.0.certificate.productionHour'],
      [variant({ certificates: Array.from({ length: 25 }, () => cert) }), 'certificates'],
      [variant({ certificates: [cert, { ...cert, certificate: { ...gc, bundleSecret: { $bytes: '07'.repeat(32) } } }] }), 'a tree index appears twice'],
      [variant({ certificates: [cert, { ...cert, treeIndex: { $bigint: '2' } }] }), 'a certificate appears twice'],
      [variant({ note: 'trust me' }), 'Unrecognized key'],
      [withMeterDay({ secretKey: 'ab' }), 'Unrecognized key'],
      ['x'.repeat(1_000_001), 'larger than'],
    ];
    for (const [text, expected] of cases) {
      const error = errorOf(text);
      expect(error.field).toBe('audit package');
      expect(error.message).toContain(expected);
    }
  });

  it('keeps error text short and free of control characters from the input', () => {
    const junk = Object.fromEntries(Array.from({ length: 200 }, (_, i) => [`k${i}\u001b[31m`, 1]));
    const error = errorOf(JSON.stringify({ ...asJson(samplePackage()), ...junk }));
    expect(error.message.length).toBeLessThan(340);
    expect(error.message).not.toMatch(/\u001b/);
    expect(error.message.endsWith('...')).toBe(true);
  });
});
