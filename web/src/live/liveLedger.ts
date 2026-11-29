// SPDX-License-Identifier: Apache-2.0
//
// Read the deployed contract's public state straight from a Midnight indexer,
// in the visitor's browser. Only token-free indexers are listed: Preview is
// Midnight-hosted and allows cross-origin reads; Preprod goes through
// Blockfrost and needs a private token, so it is never called from a page.
// Everything the indexer returns is treated as untrusted input.

import { ContractState } from '@midnight-ntwrk/compact-runtime';
import { ledger, type Ledger } from '@hourmark/contract';
import { fromHex } from '@hourmark/sdk';
import { ledgerView, type LedgerView } from '../demo/ledgerView';

export const LIVE_INDEXERS: Readonly<Record<string, string>> = {
  preview: 'https://indexer.preview.midnight.network/api/v4/graphql',
};

export const LIVE_TIMEOUT_MS = 15_000;
const MAX_MESSAGE = 200;

const QUERY = `query ContractState($address: HexEncoded!) {
  contractAction(address: $address) { state transaction { hash block { height } } }
}`;

export type LiveLedger = {
  readonly view: LedgerView;
  /** The decoded ledger itself, for checking an audit package against it. */
  readonly ledger: Ledger;
  readonly lastTxHash: string;
  readonly blockHeight: number;
};

export type FetchOptions = {
  readonly fetchFn?: typeof fetch;
  readonly signal?: AbortSignal;
  readonly timeoutMs?: number;
};

const HEX = /^(?:[0-9a-f]{2})+$/i;
const TX_HASH = /^[0-9a-f]{64}$/i;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

/** An indexer could send anything; keep what it says short. */
const clip = (text: string): string => (text.length > MAX_MESSAGE ? `${text.slice(0, MAX_MESSAGE)}…` : text);

const decodeState = (hex: string): { readonly view: LedgerView; readonly ledger: Ledger } => {
  try {
    const state = ContractState.deserialize(fromHex(hex, hex.length / 2, 'contract state'));
    const decoded = ledger(state.data);
    return { view: ledgerView(decoded), ledger: decoded };
  } catch {
    throw new Error('could not decode the contract state; it may be a different contract');
  }
};

export const decodeContractAction = (body: unknown): LiveLedger => {
  if (!isRecord(body)) throw new Error('the indexer returned an unexpected response');
  const errors = body.errors;
  if (Array.isArray(errors) && errors.length > 0) {
    const first: unknown = errors[0];
    const message = isRecord(first) && typeof first.message === 'string' ? first.message : 'unknown error';
    throw new Error(`indexer error: ${clip(message)}`);
  }
  const action = isRecord(body.data) ? body.data.contractAction : undefined;
  if (action === null || action === undefined) throw new Error('no contract at this address on this network');
  const tx = isRecord(action) && isRecord(action.transaction) ? action.transaction : undefined;
  const height = tx && isRecord(tx.block) ? tx.block.height : undefined;
  if (
    !isRecord(action) ||
    typeof action.state !== 'string' ||
    !HEX.test(action.state) ||
    typeof tx?.hash !== 'string' ||
    !TX_HASH.test(tx.hash) ||
    !Number.isSafeInteger(height) ||
    (height as number) < 0
  ) {
    throw new Error('indexer returned a malformed contract state');
  }
  return { ...decodeState(action.state), lastTxHash: tx.hash.toLowerCase(), blockHeight: height as number };
};

const waitLabel = (ms: number): string => (ms >= 1000 ? `${Math.round(ms / 1000)} s` : `${ms} ms`);

const isAbort = (error: unknown): boolean =>
  error instanceof DOMException && (error.name === 'AbortError' || error.name === 'TimeoutError');

export const fetchLiveLedger = async (indexer: string, address: string, options: FetchOptions = {}): Promise<LiveLedger> => {
  const fetchFn = options.fetchFn ?? globalThis.fetch.bind(globalThis);
  const timeoutMs = options.timeoutMs ?? LIVE_TIMEOUT_MS;
  const timeout = AbortSignal.timeout(timeoutMs);
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;
  let res: Response;
  try {
    res = await fetchFn(indexer, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query: QUERY, variables: { address } }),
      signal,
    });
  } catch (error) {
    if (options.signal?.aborted) throw error;
    if (isAbort(error)) throw new Error(`the indexer did not answer within ${waitLabel(timeoutMs)}`);
    throw new Error('the indexer could not be reached');
  }
  if (!res.ok) throw new Error(`the indexer answered ${res.status}`);
  let body: unknown;
  try {
    body = await res.json();
  } catch {
    throw new Error('the indexer did not return JSON');
  }
  return decodeContractAction(body);
};
