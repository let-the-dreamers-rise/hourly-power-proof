// SPDX-License-Identifier: Apache-2.0
//
// An in-memory ledger for the Hourmark contract. It runs the compiled circuits
// with compact-runtime exactly as a wallet would before proving, so every
// assertion in the contract is enforced, but it skips proof generation and
// the network. Used by the tests and by the no-wallet browser demo.
//
// The simulator is immutable: every call returns a new simulator.

import {
  createCircuitContext,
  createConstructorContext,
  sampleContractAddress,
  type ChargedState,
  type EncodedCoinPublicKey,
} from '@midnight-ntwrk/compact-runtime';
import { Contract, ledger, type ImpureCircuits, type Ledger } from './managed/hourmark/contract/index.js';
import { witnesses, type HourmarkPrivateState } from './witnesses.js';

export type CircuitName = keyof ImpureCircuits<HourmarkPrivateState>;

export type CircuitArgs<K extends CircuitName> = ImpureCircuits<HourmarkPrivateState>[K] extends (
  ctx: never,
  ...args: infer A
) => unknown
  ? A
  : never;

export type SimulatedCall = {
  readonly circuit: CircuitName;
  readonly ok: boolean;
  readonly error?: string;
};

export type CallOutcome = {
  readonly simulator: HourmarkSimulator;
  readonly call: SimulatedCall;
};

const COIN_PUBLIC_KEY: EncodedCoinPublicKey = { bytes: new Uint8Array(32) };

type HourmarkContract = Contract<HourmarkPrivateState, typeof witnesses>;

export type SimulatorOptions = {
  /** Replace witnesses, for example to play a dishonest prover in tests. */
  readonly witnesses?: Partial<typeof witnesses>;
};

/** Strip the compact-runtime prefix so UI and tests see the contract's own message. */
export const assertionMessage = (error: unknown): string => {
  const text = error instanceof Error ? error.message : String(error);
  const match = /failed assert: (.*)$/s.exec(text);
  return (match?.[1] ?? text).trim();
};

export class HourmarkSimulator {
  private constructor(
    private readonly contract: HourmarkContract,
    readonly address: string,
    private readonly state: ChargedState,
    readonly history: readonly SimulatedCall[],
  ) {}

  static async deploy(operatorSecret: Uint8Array, options: SimulatorOptions = {}): Promise<HourmarkSimulator> {
    const contract: HourmarkContract = new Contract({ ...witnesses, ...options.witnesses });
    const result = await contract.initialState(
      createConstructorContext<HourmarkPrivateState>({ secretKey: operatorSecret }, COIN_PUBLIC_KEY),
    );
    return new HourmarkSimulator(contract, sampleContractAddress(), result.currentContractState.data, []);
  }

  /** Same ledger, different witnesses: lets a test switch to a dishonest prover mid-scenario. */
  withWitnesses(overrides: Partial<typeof witnesses>): HourmarkSimulator {
    const contract: HourmarkContract = new Contract({ ...witnesses, ...overrides });
    return new HourmarkSimulator(contract, this.address, this.state, this.history);
  }

  get ledger(): Ledger {
    return ledger(this.state);
  }

  /**
   * Run one circuit as the holder of `privateState`. A failed assertion does not
   * throw: it returns the unchanged ledger and the contract's error message,
   * which is what a wallet shows when it refuses to build the transaction.
   */
  async call<K extends CircuitName>(
    circuit: K,
    privateState: HourmarkPrivateState,
    ...args: CircuitArgs<K>
  ): Promise<CallOutcome> {
    const context = createCircuitContext<HourmarkPrivateState>({
      circuitId: circuit,
      contractAddress: this.address,
      coinPublicKeyOrZswapState: COIN_PUBLIC_KEY,
      contractState: this.state,
      privateState,
    });
    // The generated circuit map is a union of signatures; CircuitArgs<K> picks the right one.
    const run = this.contract.impureCircuits[circuit] as unknown as (
      ctx: typeof context,
      ...rest: CircuitArgs<K>
    ) => Promise<{ context: typeof context }>;
    try {
      const result = await run(context, ...args);
      const call: SimulatedCall = { circuit, ok: true };
      return {
        simulator: new HourmarkSimulator(
          this.contract,
          this.address,
          result.context.callContext.currentQueryContext.state,
          [...this.history, call],
        ),
        call,
      };
    } catch (error) {
      const call: SimulatedCall = { circuit, ok: false, error: assertionMessage(error) };
      return {
        simulator: new HourmarkSimulator(this.contract, this.address, this.state, [...this.history, call]),
        call,
      };
    }
  }
}
