// SPDX-License-Identifier: Apache-2.0
//
// Contract-level identities. These are not wallet keys: they never hold funds.
// A participant proves knowledge of the secret inside a circuit; the ledger
// only ever sees the derived public key.

import { pureCircuits, randomBytes32 } from '@hourmark/contract';
import { fromHex, toHex } from './codec.js';

export type Identity = { readonly secretKey: Uint8Array; readonly publicKey: Uint8Array };

export const newIdentity = (): Identity => identityFromSecret(randomBytes32());

export const identityFromSecret = (secretKey: Uint8Array): Identity => ({
  secretKey,
  publicKey: pureCircuits.publicKey(secretKey),
});

export const identityFromHex = (hex: string): Identity => identityFromSecret(fromHex(hex, 32, 'secret key'));

/** Short display form of a public key, e.g. "F-3A9C1E" for a factory pseudonym. */
export const pseudonym = (publicKey: Uint8Array, prefix = 'F'): string =>
  `${prefix}-${toHex(publicKey).slice(0, 6).toUpperCase()}`;
