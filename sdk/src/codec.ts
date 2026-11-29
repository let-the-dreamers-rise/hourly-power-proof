// SPDX-License-Identifier: Apache-2.0
//
// Hex and JSON helpers. Claim inputs carry bigints and byte arrays, which plain
// JSON cannot hold, so files use tagged values: {"$bigint":"12"}, {"$bytes":"ab.."}.

import { HourmarkInputError } from './errors.js';

const HEX = /^(0x)?([0-9a-fA-F]{2})*$/;

export const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

export const fromHex = (hex: string, expectedLength?: number, field = 'hex'): Uint8Array => {
  const trimmed = hex.trim();
  if (!HEX.test(trimmed)) throw new HourmarkInputError('not a hex string', field);
  const body = trimmed.startsWith('0x') ? trimmed.slice(2) : trimmed;
  const out = new Uint8Array(body.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = Number.parseInt(body.slice(i * 2, i * 2 + 2), 16);
  if (expectedLength !== undefined && out.length !== expectedLength) {
    throw new HourmarkInputError(`expected ${expectedLength} bytes, got ${out.length}`, field);
  }
  return out;
};

export const bytesEqual = (a: Uint8Array, b: Uint8Array): boolean =>
  a.length === b.length && a.every((v, i) => v === b[i]);

export const stringifyTagged = (value: unknown): string =>
  JSON.stringify(
    value,
    // Tag the raw value held by the parent, not the one passed in: JSON.stringify
    // calls toJSON first, and testkit-js patches BigInt.prototype.toJSON (and
    // Node's Buffer has its own), which would turn values into plain strings.
    function (this: unknown, key: string, v: unknown) {
      const raw = (this as Record<string, unknown>)[key];
      if (typeof raw === 'bigint') return { $bigint: raw.toString() };
      if (raw instanceof Uint8Array) return { $bytes: toHex(raw) };
      return v;
    },
    2,
  );

export const parseTagged = <T = unknown>(text: string): T =>
  JSON.parse(text, (_key, v: unknown) => {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      const o = v as Record<string, unknown>;
      if (typeof o.$bigint === 'string' && Object.keys(o).length === 1) return BigInt(o.$bigint);
      if (typeof o.$bytes === 'string' && Object.keys(o).length === 1) return fromHex(o.$bytes);
    }
    return v;
  }) as T;

/** SHA-256 of a UTF-8 string, for hashing identifiers such as a supply point ID. */
export const sha256Utf8 = async (text: string): Promise<Uint8Array> =>
  new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
