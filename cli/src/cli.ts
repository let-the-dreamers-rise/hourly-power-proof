#!/usr/bin/env -S npx tsx
// SPDX-License-Identifier: Apache-2.0
//
// hourmark: operate Hourmark on a Midnight network.
//   hourmark --network local demo --days 3
//   hourmark --network preview status
//   hourmark --network preview audit deployments/preview-audit/2026-11-16.json
// status and audit only read the public ledger: no wallet, no funds.

import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Command } from 'commander';
import {
  formatBps,
  localDate,
  MAX_AUDIT_PACKAGE_BYTES,
  parseAuditPackage,
  pseudonym,
  toHex,
  verifyAuditPackage,
} from '@hourmark/sdk';
import { CONTRACT_ADDRESS, resolveContract } from './audit-target.js';
import {
  isNetworkName,
  NETWORK_NAMES,
  networkConfig,
  privateStatePasswordFor,
  redactSecrets,
  walletSeedFor,
  type NetworkName,
} from './chain/config.js';
import { readLedger } from './chain/contract.js';
import { buildProviders, buildReadProviders } from './chain/providers.js';
import { describeFeeWallet, openFeeWallet } from './chain/wallet.js';
import { envFileFor, writeWalletEnv } from './secrets.js';
import { runScenario } from './demo/scenario.js';
import type { Session } from './ops.js';
import { loadState, ROLES, saveState, stateDirFor } from './store.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

// Errors from the wallet or indexer clients can carry tokenised URLs. Nothing
// leaves this process unredacted, including crashes outside any command.
const die = (error: unknown): never => {
  const text = error instanceof Error ? (error.stack ?? error.message) : String(error);
  process.stderr.write(`${redactSecrets(text)}\n`);
  process.exit(1);
};
process.on('unhandledRejection', die);
process.on('uncaughtException', die);
const TEPCO_CSV = join(ROOT, 'data/tepco/area-supply-2026-11-16_22.csv');

const log = (message: string) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${redactSecrets(message)}`);

const withSession = async <T>(name: NetworkName, fn: (s: Session) => Promise<T>): Promise<T> => {
  const network = networkConfig(name);
  const wallet = await openFeeWallet(network, walletSeedFor(network), log);
  log(`fee wallet ${wallet.address}`);
  try {
    const providers = buildProviders(network, wallet, privateStatePasswordFor(network), stateDirFor(ROOT, name));
    return await fn({ providers, log });
  } finally {
    await wallet.stop();
  }
};

/** Public state only, straight from the indexer: auditors need no wallet. */
const readPublicLedger = (name: NetworkName, address: string) => {
  if (!CONTRACT_ADDRESS.test(address)) throw new Error('a contract address is 32 bytes of hex (64 characters)');
  return readLedger(buildReadProviders(networkConfig(name)), address);
};

const program = new Command()
  .name('hourmark')
  .description('Hourly clean-power claims on Midnight')
  .option('-n, --network <name>', NETWORK_NAMES.join(' | '), 'local');

const networkOf = (): NetworkName => {
  const name = String(program.opts().network);
  if (!isNetworkName(name)) throw new Error(`unknown network "${name}" (use ${NETWORK_NAMES.join(', ')})`);
  return name;
};

// Secrets for a public network live in .env.<network>; the shell environment wins.
program.hook('preAction', () => {
  const file = envFileFor(ROOT, networkOf());
  if (existsSync(file)) process.loadEnvFile(file);
});

const publicNetwork = (): Exclude<NetworkName, 'local'> => {
  const name = networkOf();
  if (name === 'local') throw new Error('the local network uses its funded genesis wallet; pick --network preview or preprod');
  return name;
};

program
  .command('init-wallet')
  .description('Create a fee wallet for a public test network in .env.<network> (seed never printed)')
  .action(() => {
    const path = writeWalletEnv(ROOT, publicNetwork());
    console.log(`wrote ${path} (owner-only). Next: hourmark --network ${networkOf()} wallet`);
  });

program
  .command('wallet')
  .description('Show the fee wallet address to fund from the faucet, and its balances with --sync')
  .option('--sync', 'sync the wallet and print NIGHT and DUST balances')
  .action(async (opts: { sync?: boolean }) => {
    const network = networkConfig(networkOf());
    const info = await describeFeeWallet(network, walletSeedFor(network), Boolean(opts.sync), log);
    console.log(`network   ${network.name}`);
    console.log(`address   ${info.address}`);
    if (network.faucet) console.log(`faucet    ${network.faucet}`);
    if (info.night !== undefined) console.log(`tNIGHT    ${info.night}`);
    if (info.dust !== undefined) console.log(`DUST      ${info.dust}`);
  });

program
  .command('keys')
  .description('Show the public keys of this machine\'s role identities (creates them if missing)')
  .action(() => {
    const state = loadState(ROOT, networkOf());
    saveState(ROOT, state);
    for (const role of ROLES) console.log(`${role.padEnd(9)} ${toHex(state.identities[role].publicKey)}`);
  });

program
  .command('demo')
  .description('Run the full scenario: deploy, register, issue, attest, claim, then a refused double claim')
  .option('-d, --days <n>', 'how many demo days to claim (1-7)', '3')
  .action(async (opts: { days: string }) => {
    const days = Number(opts.days);
    if (!Number.isInteger(days) || days < 1 || days > 7) throw new Error('--days must be 1 to 7');
    const name = networkOf();
    await withSession(name, (s) => runScenario(s, loadState(ROOT, name), { root: ROOT, days, tepcoCsv: TEPCO_CSV }));
  });

program
  .command('status')
  .description('Read the public ledger: registry, counters and every claim')
  .action(async () => {
    // Read-only: never rewrites deployments/<network>.json, which only `demo` writes.
    const name = networkOf();
    const target = resolveContract(ROOT, name, loadState(ROOT, name).contractAddress, `.hourmark/${name}/state.json`);
    const ledger = await readPublicLedger(name, target.address);
    console.log(`contract     ${target.address} (from ${target.source})`);
    console.log(`issuers      ${ledger.issuers.size()}   attestors ${ledger.attestors.size()}`);
    console.log(`certificates ${ledger.certificatesIssued}   meter-days ${ledger.meterDaysAttested}   claims ${ledger.claimsAccepted}`);
    console.log(`nullifiers   ${ledger.spent.size()}`);
    for (const [id, rec] of ledger.claims) {
      console.log(
        `  ${localDate(rec.startHour)}  ${pseudonym(rec.claimant)}  ${formatBps(rec.matchBps).padStart(7)}  ${rec.fullHours}/24 h  claim ${toHex(id).slice(0, 16)}`,
      );
    }
  });

program
  .command('audit <package>')
  .description('Verify an audit package against the live ledger (read-only: no wallet needed)')
  .option('--contract <address>', 'the contract the claim must be on (default: deployments/<network>.json, never the package)')
  .action(async (file: string, opts: { contract?: string }) => {
    const name = networkOf();
    const target = resolveContract(ROOT, name, opts.contract);
    if (statSync(file).size > MAX_AUDIT_PACKAGE_BYTES) throw new Error(`${file} is larger than ${MAX_AUDIT_PACKAGE_BYTES} bytes`);
    const pkg = parseAuditPackage(readFileSync(file, 'utf8'));
    console.log(`checking against contract ${target.address} (from ${target.source})`);
    const ledger = await readPublicLedger(name, target.address);
    const report = verifyAuditPackage(ledger, pkg, { contractAddress: target.address });
    for (const c of report.checks) console.log(`${c.ok ? 'PASS' : 'FAIL'}  ${c.name}  (${c.detail})`);
    console.log(report.ok ? 'audit package verified against the ledger' : 'audit package does NOT match the ledger');
    process.exitCode = report.ok ? 0 : 1;
  });

program.parseAsync().then(
  () => process.exit(process.exitCode ?? 0),
  (error: unknown) => {
    process.stderr.write(`${redactSecrets(error instanceof Error ? error.message : String(error))}\n`);
    process.exit(1);
  },
);
