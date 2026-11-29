// SPDX-License-Identifier: Apache-2.0
//
// Which contract a read-only command (status, audit) reads. For an audit it
// must not come from the audit package itself: a factory could name a
// contract it deployed and controls. The address comes from --contract (or
// this machine's own state), or from this repository's public record of the
// run (deployments/<network>.json).

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const CONTRACT_ADDRESS = /^[0-9a-fA-F]{64}$/;

export type AuditTarget = { readonly address: string; readonly source: string };

const recordedAddress = (path: string): string | undefined => {
  if (!existsSync(path)) return undefined;
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    throw new Error(`${path} is not valid JSON`);
  }
  const address = typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>).contractAddress : undefined;
  return typeof address === 'string' ? address : undefined;
};

export const resolveContract = (
  root: string,
  network: string,
  explicit?: string,
  explicitSource = '--contract',
): AuditTarget => {
  const recordPath = join(root, 'deployments', `${network}.json`);
  const address = explicit ?? recordedAddress(recordPath);
  if (address === undefined) {
    throw new Error(
      `no contract recorded for ${network}: pass --contract <address>, taken from a source you trust rather than from the package`,
    );
  }
  if (!CONTRACT_ADDRESS.test(address)) throw new Error('a contract address is 32 bytes of hex (64 characters)');
  return { address: address.toLowerCase(), source: explicit !== undefined ? explicitSource : `deployments/${network}.json` };
};
