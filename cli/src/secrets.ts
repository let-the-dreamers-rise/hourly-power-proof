// SPDX-License-Identifier: Apache-2.0
//
// A fee wallet for a public test network, created on this machine. The seed
// and the private-state password go straight into a gitignored, owner-only
// .env.<network> file and are never printed.

import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { writeOwnerOnly } from './owner-only.js';
import { join } from 'node:path';
import type { NetworkName } from './chain/config.js';

export const envFileFor = (root: string, network: NetworkName): string => join(root, `.env.${network}`);

/** 24 random bytes, base64url, plus one of each class the private-state store requires. */
export const newStatePassword = (): string => `${randomBytes(24).toString('base64url')}Aa1-`;

export const newWalletSeed = (): string => randomBytes(32).toString('hex');

export const writeWalletEnv = (root: string, network: Exclude<NetworkName, 'local'>): string => {
  const path = envFileFor(root, network);
  if (existsSync(path)) throw new Error(`${path} already exists; delete it first only if its wallet holds nothing you need`);
  const lines = [
    `# Hourmark fee wallet for ${network}. Generated on this machine. Never commit or share this file.`,
    `HOURMARK_WALLET_SEED=${newWalletSeed()}`,
    `HOURMARK_PRIVATE_STATE_PASSWORD=${newStatePassword()}`,
    ...(network === 'preprod' ? ['# Midnight Preprod project id from blockfrost.io', 'BLOCKFROST_PROJECT_ID='] : []),
    '',
  ];
  writeOwnerOnly(path, lines.join('\n'), 'wx');
  return path;
};
