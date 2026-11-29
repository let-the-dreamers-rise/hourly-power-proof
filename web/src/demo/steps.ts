// SPDX-License-Identifier: Apache-2.0
// The six steps of the walkthrough, in order, and what each one runs.

import { attest, claim, doubleClaim, issue, setup, audit, type DemoWorld, type Party } from './engine';
import type { GridHalfHour } from '@hourmark/demo';

export type StepId = 'register' | 'issue' | 'attest' | 'claim' | 'double' | 'audit';

export type DemoStep = {
  readonly id: StepId;
  readonly party: Party;
  readonly title: string;
  readonly action: string;
  readonly body: string;
};

export const DEMO_STEPS: readonly DemoStep[] = [
  {
    id: 'register',
    party: 'operator',
    title: 'Register the parties',
    action: 'Deploy and register',
    body: 'The operator deploys the contract and registers a certificate registry and a meter-data provider by their public keys.',
  },
  {
    id: 'issue',
    party: 'issuer',
    title: 'Issue hourly certificates',
    action: 'Issue the certificates',
    body: 'The registry issues one solar certificate for each hour the PPA produced, to the factory’s key. The ledger receives commitments only.',
  },
  {
    id: 'attest',
    party: 'attestor',
    title: 'Attest the meter readings',
    action: 'Attest the day',
    body: 'The meter-data provider commits the factory’s 24 hourly readings. The ledger receives one salted commitment.',
  },
  {
    id: 'claim',
    party: 'factory',
    title: 'Prove the day',
    action: 'Prove and claim',
    body: 'The factory proves its hourly match from private inputs. The ledger receives the figure and 24 nullifiers, one per hour slot.',
  },
  {
    id: 'double',
    party: 'factory',
    title: 'Count the certificates twice',
    action: 'Try the double claim',
    body: 'A second supply point is attested, and the factory tries to count the same certificates against it as well.',
  },
  {
    id: 'audit',
    party: 'auditor',
    title: 'Audit the claim',
    action: 'Verify the package',
    body: 'The factory hands its auditor the openings behind the claim. The auditor checks every one against the public ledger.',
  },
];

export const PARTY_LABEL: Readonly<Record<Party, string>> = {
  operator: 'Operator',
  issuer: 'Certificate registry',
  attestor: 'Meter-data provider',
  factory: 'Factory',
  auditor: 'Auditor',
};

export type StepContext = { readonly date: string; readonly share: number; readonly grid: readonly GridHalfHour[] };

/** Run one step. The register step creates the world; the others need it. */
export const runStep = async (id: StepId, world: DemoWorld | undefined, ctx: StepContext): Promise<DemoWorld> => {
  if (id === 'register') return setup(ctx.date, ctx.share);
  if (!world) throw new Error('register the parties first');
  switch (id) {
    case 'issue':
      return issue(world, ctx.grid);
    case 'attest':
      return attest(world);
    case 'claim':
      return claim(world);
    case 'double':
      return doubleClaim(world);
    case 'audit':
      return audit(world).world;
  }
};
