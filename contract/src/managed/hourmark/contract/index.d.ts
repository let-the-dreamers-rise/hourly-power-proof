import type * as __compactRuntime from '@midnight-ntwrk/compact-runtime';

export enum EnergySource { solar = 0,
                           wind = 1,
                           hydro = 2,
                           geothermal = 3,
                           biomass = 4,
                           nuclear = 5,
                           gas = 6,
                           coal = 7,
                           oil = 8,
                           other = 9
}

export type GranularCertificate = { issuer: Uint8Array;
                                    productionDevice: Uint8Array;
                                    energySource: EnergySource;
                                    productionHour: bigint;
                                    bundleQuantityWh: bigint;
                                    accountHolder: Uint8Array;
                                    bundleSecret: Uint8Array
                                  };

export type CertificateSlot = { present: boolean;
                                certificate: GranularCertificate;
                                path: { leaf: Uint8Array,
                                        path: { sibling: { field: bigint },
                                                goes_left: boolean
                                              }[]
                                      }
                              };

export type MeterDay = { meteringPoint: Uint8Array;
                         accountHolder: Uint8Array;
                         startHour: bigint;
                         loadWh: bigint[];
                         salt: Uint8Array
                       };

export type ClaimRecord = { claimant: Uint8Array;
                            startHour: bigint;
                            matchBps: bigint;
                            fullHours: bigint
                          };

export type Witnesses<PS> = {
  callerSecret(context: __compactRuntime.WitnessContext<Ledger, PS>): [PS, Uint8Array];
  meterDay(context: __compactRuntime.WitnessContext<Ledger, PS>): [PS, MeterDay];
  meterDayPath(context: __compactRuntime.WitnessContext<Ledger, PS>,
               leaf_0: Uint8Array): [PS, { leaf: Uint8Array,
                                           path: { sibling: { field: bigint },
                                                   goes_left: boolean
                                                 }[]
                                         }];
  certificateSlot(context: __compactRuntime.WitnessContext<Ledger, PS>,
                  hour_0: bigint): [PS, CertificateSlot];
}

export type ImpureCircuits<PS> = {
  addIssuer(context: __compactRuntime.CircuitContext<PS>, issuer_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  removeIssuer(context: __compactRuntime.CircuitContext<PS>,
               issuer_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  addAttestor(context: __compactRuntime.CircuitContext<PS>,
              attestor_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  removeAttestor(context: __compactRuntime.CircuitContext<PS>,
                 attestor_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  issueCertificate(context: __compactRuntime.CircuitContext<PS>,
                   gc_0: GranularCertificate): Promise<__compactRuntime.CircuitResults<PS, []>>;
  issueCertificateBatch(context: __compactRuntime.CircuitContext<PS>,
                        batch_0: GranularCertificate[],
                        count_0: bigint): Promise<__compactRuntime.CircuitResults<PS, []>>;
  attestMeterDay(context: __compactRuntime.CircuitContext<PS>, md_0: MeterDay): Promise<__compactRuntime.CircuitResults<PS, []>>;
  claimDay(context: __compactRuntime.CircuitContext<PS>,
           startHour_0: bigint,
           matchBps_0: bigint,
           fullHours_0: bigint): Promise<__compactRuntime.CircuitResults<PS, []>>;
}

export type ProvableCircuits<PS> = {
  addIssuer(context: __compactRuntime.CircuitContext<PS>, issuer_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  removeIssuer(context: __compactRuntime.CircuitContext<PS>,
               issuer_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  addAttestor(context: __compactRuntime.CircuitContext<PS>,
              attestor_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  removeAttestor(context: __compactRuntime.CircuitContext<PS>,
                 attestor_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  issueCertificate(context: __compactRuntime.CircuitContext<PS>,
                   gc_0: GranularCertificate): Promise<__compactRuntime.CircuitResults<PS, []>>;
  issueCertificateBatch(context: __compactRuntime.CircuitContext<PS>,
                        batch_0: GranularCertificate[],
                        count_0: bigint): Promise<__compactRuntime.CircuitResults<PS, []>>;
  attestMeterDay(context: __compactRuntime.CircuitContext<PS>, md_0: MeterDay): Promise<__compactRuntime.CircuitResults<PS, []>>;
  claimDay(context: __compactRuntime.CircuitContext<PS>,
           startHour_0: bigint,
           matchBps_0: bigint,
           fullHours_0: bigint): Promise<__compactRuntime.CircuitResults<PS, []>>;
}

export type PureCircuits = {
  publicKey(sk_0: Uint8Array): Uint8Array;
  certificateLeaf(gc_0: GranularCertificate): Uint8Array;
  certificateNullifier(gc_0: GranularCertificate): Uint8Array;
  paddingNullifier(gc_0: GranularCertificate): Uint8Array;
  emptySlotLeaf(): Uint8Array;
  merkleRoot(path_0: { leaf: Uint8Array,
                       path: { sibling: { field: bigint }, goes_left: boolean }[]
                     }): { field: bigint };
  isRenewable(source_0: EnergySource): boolean;
  meterDayLeaf(md_0: MeterDay): Uint8Array;
  claimId(md_0: MeterDay): Uint8Array;
}

export type Circuits<PS> = {
  publicKey(context: __compactRuntime.CircuitContext<PS>, sk_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  certificateLeaf(context: __compactRuntime.CircuitContext<PS>,
                  gc_0: GranularCertificate): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  certificateNullifier(context: __compactRuntime.CircuitContext<PS>,
                       gc_0: GranularCertificate): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  paddingNullifier(context: __compactRuntime.CircuitContext<PS>,
                   gc_0: GranularCertificate): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  emptySlotLeaf(context: __compactRuntime.CircuitContext<PS>): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  merkleRoot(context: __compactRuntime.CircuitContext<PS>,
             path_0: { leaf: Uint8Array,
                       path: { sibling: { field: bigint }, goes_left: boolean }[]
                     }): Promise<__compactRuntime.CircuitResults<PS, { field: bigint
                                                                     }>>;
  isRenewable(context: __compactRuntime.CircuitContext<PS>,
              source_0: EnergySource): Promise<__compactRuntime.CircuitResults<PS, boolean>>;
  meterDayLeaf(context: __compactRuntime.CircuitContext<PS>, md_0: MeterDay): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  claimId(context: __compactRuntime.CircuitContext<PS>, md_0: MeterDay): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  addIssuer(context: __compactRuntime.CircuitContext<PS>, issuer_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  removeIssuer(context: __compactRuntime.CircuitContext<PS>,
               issuer_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  addAttestor(context: __compactRuntime.CircuitContext<PS>,
              attestor_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  removeAttestor(context: __compactRuntime.CircuitContext<PS>,
                 attestor_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  issueCertificate(context: __compactRuntime.CircuitContext<PS>,
                   gc_0: GranularCertificate): Promise<__compactRuntime.CircuitResults<PS, []>>;
  issueCertificateBatch(context: __compactRuntime.CircuitContext<PS>,
                        batch_0: GranularCertificate[],
                        count_0: bigint): Promise<__compactRuntime.CircuitResults<PS, []>>;
  attestMeterDay(context: __compactRuntime.CircuitContext<PS>, md_0: MeterDay): Promise<__compactRuntime.CircuitResults<PS, []>>;
  claimDay(context: __compactRuntime.CircuitContext<PS>,
           startHour_0: bigint,
           matchBps_0: bigint,
           fullHours_0: bigint): Promise<__compactRuntime.CircuitResults<PS, []>>;
}

export type Ledger = {
  readonly operator: Uint8Array;
  issuers: {
    isEmpty(): boolean;
    size(): bigint;
    member(elem_0: Uint8Array): boolean;
    [Symbol.iterator](): Iterator<Uint8Array>
  };
  attestors: {
    isEmpty(): boolean;
    size(): bigint;
    member(elem_0: Uint8Array): boolean;
    [Symbol.iterator](): Iterator<Uint8Array>
  };
  certificates: {
    isFull(): boolean;
    checkRoot(rt_0: { field: bigint }): boolean;
    root(): __compactRuntime.MerkleTreeDigest;
    firstFree(): bigint;
    pathForLeaf(index_0: bigint, leaf_0: Uint8Array): __compactRuntime.MerkleTreePath<Uint8Array>;
    findPathForLeaf(leaf_0: Uint8Array): __compactRuntime.MerkleTreePath<Uint8Array> | undefined;
    history(): Iterator<__compactRuntime.MerkleTreeDigest>
  };
  meterDays: {
    isFull(): boolean;
    checkRoot(rt_0: { field: bigint }): boolean;
    root(): __compactRuntime.MerkleTreeDigest;
    firstFree(): bigint;
    pathForLeaf(index_0: bigint, leaf_0: Uint8Array): __compactRuntime.MerkleTreePath<Uint8Array>;
    findPathForLeaf(leaf_0: Uint8Array): __compactRuntime.MerkleTreePath<Uint8Array> | undefined;
    history(): Iterator<__compactRuntime.MerkleTreeDigest>
  };
  spent: {
    isEmpty(): boolean;
    size(): bigint;
    member(key_0: Uint8Array): boolean;
    lookup(key_0: Uint8Array): Uint8Array;
    [Symbol.iterator](): Iterator<[Uint8Array, Uint8Array]>
  };
  claims: {
    isEmpty(): boolean;
    size(): bigint;
    member(key_0: Uint8Array): boolean;
    lookup(key_0: Uint8Array): ClaimRecord;
    [Symbol.iterator](): Iterator<[Uint8Array, ClaimRecord]>
  };
  readonly certificatesIssued: bigint;
  readonly meterDaysAttested: bigint;
  readonly claimsAccepted: bigint;
}

export declare class Contract<PS = any, W extends Witnesses<PS> = Witnesses<PS>> {
  witnesses: W;
  circuits: Circuits<PS>;
  impureCircuits: ImpureCircuits<PS>;
  provableCircuits: ProvableCircuits<PS>;
  constructor(witnesses: W);
  initialState(context: __compactRuntime.ConstructorContext<PS>): Promise<__compactRuntime.ConstructorResult<PS>>;
}

export declare function ledger(state: __compactRuntime.StateValue | __compactRuntime.ChargedState): Ledger;
export declare const pureCircuits: PureCircuits;
export declare const expectedVk: Record<string, string>;
export declare const circuitSignatures: __compactRuntime.CircuitSignatures;
export declare const declaredInterfaces: __compactRuntime.DeclaredInterfaces;
