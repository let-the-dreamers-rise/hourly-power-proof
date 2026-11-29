import * as __compactRuntime from '@midnight-ntwrk/compact-runtime';
__compactRuntime.checkRuntimeVersion('0.21.0');

export var EnergySource;
(function (EnergySource) {
  EnergySource[EnergySource['solar'] = 0] = 'solar';
  EnergySource[EnergySource['wind'] = 1] = 'wind';
  EnergySource[EnergySource['hydro'] = 2] = 'hydro';
  EnergySource[EnergySource['geothermal'] = 3] = 'geothermal';
  EnergySource[EnergySource['biomass'] = 4] = 'biomass';
  EnergySource[EnergySource['nuclear'] = 5] = 'nuclear';
  EnergySource[EnergySource['gas'] = 6] = 'gas';
  EnergySource[EnergySource['coal'] = 7] = 'coal';
  EnergySource[EnergySource['oil'] = 8] = 'oil';
  EnergySource[EnergySource['other'] = 9] = 'other';
})(EnergySource || (EnergySource = {}));

const _descriptor_0 = new __compactRuntime.CompactTypeBytes(32);

const _descriptor_1 = __compactRuntime.CompactTypeField;

class _MerkleTreeDigest_0 {
  alignment() {
    return _descriptor_1.alignment();
  }
  fromValue(value_0) {
    return {
      field: _descriptor_1.fromValue(value_0)
    }
  }
  toValue(value_0) {
    return _descriptor_1.toValue(value_0.field);
  }
}

const _descriptor_2 = new _MerkleTreeDigest_0();

const _descriptor_3 = __compactRuntime.CompactTypeBoolean;

const _descriptor_4 = new __compactRuntime.CompactTypeUnsignedInteger(4294967295n, 4);

const _descriptor_5 = new __compactRuntime.CompactTypeUnsignedInteger(65535n, 2);

const _descriptor_6 = new __compactRuntime.CompactTypeUnsignedInteger(255n, 1);

class _ClaimRecord_0 {
  alignment() {
    return _descriptor_0.alignment().concat(_descriptor_4.alignment().concat(_descriptor_5.alignment().concat(_descriptor_6.alignment())));
  }
  fromValue(value_0) {
    return {
      claimant: _descriptor_0.fromValue(value_0),
      startHour: _descriptor_4.fromValue(value_0),
      matchBps: _descriptor_5.fromValue(value_0),
      fullHours: _descriptor_6.fromValue(value_0)
    }
  }
  toValue(value_0) {
    return _descriptor_0.toValue(value_0.claimant).concat(_descriptor_4.toValue(value_0.startHour).concat(_descriptor_5.toValue(value_0.matchBps).concat(_descriptor_6.toValue(value_0.fullHours))));
  }
}

const _descriptor_7 = new _ClaimRecord_0();

const _descriptor_8 = new __compactRuntime.CompactTypeVector(24, _descriptor_4);

class _MeterDay_0 {
  alignment() {
    return _descriptor_0.alignment().concat(_descriptor_0.alignment().concat(_descriptor_4.alignment().concat(_descriptor_8.alignment().concat(_descriptor_0.alignment()))));
  }
  fromValue(value_0) {
    return {
      meteringPoint: _descriptor_0.fromValue(value_0),
      accountHolder: _descriptor_0.fromValue(value_0),
      startHour: _descriptor_4.fromValue(value_0),
      loadWh: _descriptor_8.fromValue(value_0),
      salt: _descriptor_0.fromValue(value_0)
    }
  }
  toValue(value_0) {
    return _descriptor_0.toValue(value_0.meteringPoint).concat(_descriptor_0.toValue(value_0.accountHolder).concat(_descriptor_4.toValue(value_0.startHour).concat(_descriptor_8.toValue(value_0.loadWh).concat(_descriptor_0.toValue(value_0.salt)))));
  }
}

const _descriptor_9 = new _MeterDay_0();

const _descriptor_10 = new __compactRuntime.CompactTypeEnum(9, 1);

class _GranularCertificate_0 {
  alignment() {
    return _descriptor_0.alignment().concat(_descriptor_0.alignment().concat(_descriptor_10.alignment().concat(_descriptor_4.alignment().concat(_descriptor_4.alignment().concat(_descriptor_0.alignment().concat(_descriptor_0.alignment()))))));
  }
  fromValue(value_0) {
    return {
      issuer: _descriptor_0.fromValue(value_0),
      productionDevice: _descriptor_0.fromValue(value_0),
      energySource: _descriptor_10.fromValue(value_0),
      productionHour: _descriptor_4.fromValue(value_0),
      bundleQuantityWh: _descriptor_4.fromValue(value_0),
      accountHolder: _descriptor_0.fromValue(value_0),
      bundleSecret: _descriptor_0.fromValue(value_0)
    }
  }
  toValue(value_0) {
    return _descriptor_0.toValue(value_0.issuer).concat(_descriptor_0.toValue(value_0.productionDevice).concat(_descriptor_10.toValue(value_0.energySource).concat(_descriptor_4.toValue(value_0.productionHour).concat(_descriptor_4.toValue(value_0.bundleQuantityWh).concat(_descriptor_0.toValue(value_0.accountHolder).concat(_descriptor_0.toValue(value_0.bundleSecret)))))));
  }
}

const _descriptor_11 = new _GranularCertificate_0();

const _descriptor_12 = new __compactRuntime.CompactTypeVector(12, _descriptor_11);

class _MerkleTreePathEntry_0 {
  alignment() {
    return _descriptor_2.alignment().concat(_descriptor_3.alignment());
  }
  fromValue(value_0) {
    return {
      sibling: _descriptor_2.fromValue(value_0),
      goes_left: _descriptor_3.fromValue(value_0)
    }
  }
  toValue(value_0) {
    return _descriptor_2.toValue(value_0.sibling).concat(_descriptor_3.toValue(value_0.goes_left));
  }
}

const _descriptor_13 = new _MerkleTreePathEntry_0();

const _descriptor_14 = new __compactRuntime.CompactTypeVector(16, _descriptor_13);

class _MerkleTreePath_0 {
  alignment() {
    return _descriptor_0.alignment().concat(_descriptor_14.alignment());
  }
  fromValue(value_0) {
    return {
      leaf: _descriptor_0.fromValue(value_0),
      path: _descriptor_14.fromValue(value_0)
    }
  }
  toValue(value_0) {
    return _descriptor_0.toValue(value_0.leaf).concat(_descriptor_14.toValue(value_0.path));
  }
}

const _descriptor_15 = new _MerkleTreePath_0();

class _CertificateSlot_0 {
  alignment() {
    return _descriptor_3.alignment().concat(_descriptor_11.alignment().concat(_descriptor_15.alignment()));
  }
  fromValue(value_0) {
    return {
      present: _descriptor_3.fromValue(value_0),
      certificate: _descriptor_11.fromValue(value_0),
      path: _descriptor_15.fromValue(value_0)
    }
  }
  toValue(value_0) {
    return _descriptor_3.toValue(value_0.present).concat(_descriptor_11.toValue(value_0.certificate).concat(_descriptor_15.toValue(value_0.path)));
  }
}

const _descriptor_16 = new _CertificateSlot_0();

const _descriptor_17 = new __compactRuntime.CompactTypeVector(2, _descriptor_0);

const _descriptor_18 = new __compactRuntime.CompactTypeVector(2, _descriptor_1);

const _descriptor_19 = new __compactRuntime.CompactTypeUnsignedInteger(18446744073709551615n, 8);

class _Either_0 {
  alignment() {
    return _descriptor_3.alignment().concat(_descriptor_0.alignment().concat(_descriptor_0.alignment()));
  }
  fromValue(value_0) {
    return {
      is_left: _descriptor_3.fromValue(value_0),
      left: _descriptor_0.fromValue(value_0),
      right: _descriptor_0.fromValue(value_0)
    }
  }
  toValue(value_0) {
    return _descriptor_3.toValue(value_0.is_left).concat(_descriptor_0.toValue(value_0.left).concat(_descriptor_0.toValue(value_0.right)));
  }
}

const _descriptor_20 = new _Either_0();

const _descriptor_21 = new __compactRuntime.CompactTypeUnsignedInteger(340282366920938463463374607431768211455n, 16);

class _ContractAddress_0 {
  alignment() {
    return _descriptor_0.alignment();
  }
  fromValue(value_0) {
    return {
      bytes: _descriptor_0.fromValue(value_0)
    }
  }
  toValue(value_0) {
    return _descriptor_0.toValue(value_0.bytes);
  }
}

const _descriptor_22 = new _ContractAddress_0();

class _UserAddress_0 {
  alignment() {
    return _descriptor_0.alignment();
  }
  fromValue(value_0) {
    return {
      bytes: _descriptor_0.fromValue(value_0)
    }
  }
  toValue(value_0) {
    return _descriptor_0.toValue(value_0.bytes);
  }
}

const _descriptor_23 = new _UserAddress_0();

class _Either_1 {
  alignment() {
    return _descriptor_3.alignment().concat(_descriptor_22.alignment().concat(_descriptor_23.alignment()));
  }
  fromValue(value_0) {
    return {
      is_left: _descriptor_3.fromValue(value_0),
      left: _descriptor_22.fromValue(value_0),
      right: _descriptor_23.fromValue(value_0)
    }
  }
  toValue(value_0) {
    return _descriptor_3.toValue(value_0.is_left).concat(_descriptor_22.toValue(value_0.left).concat(_descriptor_23.toValue(value_0.right)));
  }
}

const _descriptor_24 = new _Either_1();

class _Maybe_0 {
  alignment() {
    return _descriptor_3.alignment().concat(_descriptor_24.alignment());
  }
  fromValue(value_0) {
    return {
      is_some: _descriptor_3.fromValue(value_0),
      value: _descriptor_24.fromValue(value_0)
    }
  }
  toValue(value_0) {
    return _descriptor_3.toValue(value_0.is_some).concat(_descriptor_24.toValue(value_0.value));
  }
}

const _descriptor_25 = new _Maybe_0();

export class Contract {
  witnesses;
  constructor(...args_0) {
    if (args_0.length !== 1) {
      throw new __compactRuntime.CompactError(`Contract constructor: expected 1 argument, received ${args_0.length}`);
    }
    const witnesses_0 = args_0[0];
    if (typeof(witnesses_0) !== 'object') {
      throw new __compactRuntime.CompactError('first (witnesses) argument to Contract constructor is not an object');
    }
    if (typeof(witnesses_0.callerSecret) !== 'function') {
      throw new __compactRuntime.CompactError('first (witnesses) argument to Contract constructor does not contain a function-valued field named callerSecret');
    }
    if (typeof(witnesses_0.meterDay) !== 'function') {
      throw new __compactRuntime.CompactError('first (witnesses) argument to Contract constructor does not contain a function-valued field named meterDay');
    }
    if (typeof(witnesses_0.meterDayPath) !== 'function') {
      throw new __compactRuntime.CompactError('first (witnesses) argument to Contract constructor does not contain a function-valued field named meterDayPath');
    }
    if (typeof(witnesses_0.certificateSlot) !== 'function') {
      throw new __compactRuntime.CompactError('first (witnesses) argument to Contract constructor does not contain a function-valued field named certificateSlot');
    }
    this.witnesses = witnesses_0;
    this.circuits = {
      async publicKey(context, ...args_1) {
        return { result: pureCircuits.publicKey(...args_1), context };
      },
      async certificateLeaf(context, ...args_1) {
        return { result: pureCircuits.certificateLeaf(...args_1), context };
      },
      async certificateNullifier(context, ...args_1) {
        return { result: pureCircuits.certificateNullifier(...args_1), context };
      },
      async paddingNullifier(context, ...args_1) {
        return { result: pureCircuits.paddingNullifier(...args_1), context };
      },
      async emptySlotLeaf(context, ...args_1) {
        return { result: pureCircuits.emptySlotLeaf(...args_1), context };
      },
      async merkleRoot(context, ...args_1) {
        return { result: pureCircuits.merkleRoot(...args_1), context };
      },
      async isRenewable(context, ...args_1) {
        return { result: pureCircuits.isRenewable(...args_1), context };
      },
      async meterDayLeaf(context, ...args_1) {
        return { result: pureCircuits.meterDayLeaf(...args_1), context };
      },
      async claimId(context, ...args_1) {
        return { result: pureCircuits.claimId(...args_1), context };
      },
      addIssuer: async (...args_1) => {
        if (args_1.length !== 2) {
          throw new __compactRuntime.CompactError(`addIssuer: expected 2 arguments (as invoked from Typescript), received ${args_1.length}`);
        }
        const contextOrig_0 = args_1[0];
        const issuer_0 = args_1[1];
        if (!(typeof(contextOrig_0) === 'object' && contextOrig_0.callContext.currentQueryContext != undefined)) {
          __compactRuntime.typeError('addIssuer',
                                     'argument 1 (as invoked from Typescript)',
                                     'hourmark.compact line 171 char 1',
                                     'CircuitContext',
                                     contextOrig_0)
        }
        if (!(issuer_0.buffer instanceof ArrayBuffer && issuer_0.BYTES_PER_ELEMENT === 1 && issuer_0.length === 32)) {
          __compactRuntime.typeError('addIssuer',
                                     'argument 1 (argument 2 as invoked from Typescript)',
                                     'hourmark.compact line 171 char 1',
                                     'Bytes<32>',
                                     issuer_0)
        }
        const context = __compactRuntime.copyCircuitContext(contextOrig_0);
        const partialProofData = {
          input: {
            value: _descriptor_0.toValue(issuer_0),
            alignment: _descriptor_0.alignment()
          },
          output: undefined,
          publicTranscript: [],
          privateTranscriptOutputs: []
        };
        const result_0 = await this._addIssuer_0(context,
                                                 partialProofData,
                                                 issuer_0);
        partialProofData.output = { value: [], alignment: [] };
        __compactRuntime.finalizeCallProofData(context, partialProofData);
        return { result: result_0, context: context, gasCost: context.callContext.currentGasCost };
      },
      removeIssuer: async (...args_1) => {
        if (args_1.length !== 2) {
          throw new __compactRuntime.CompactError(`removeIssuer: expected 2 arguments (as invoked from Typescript), received ${args_1.length}`);
        }
        const contextOrig_0 = args_1[0];
        const issuer_0 = args_1[1];
        if (!(typeof(contextOrig_0) === 'object' && contextOrig_0.callContext.currentQueryContext != undefined)) {
          __compactRuntime.typeError('removeIssuer',
                                     'argument 1 (as invoked from Typescript)',
                                     'hourmark.compact line 176 char 1',
                                     'CircuitContext',
                                     contextOrig_0)
        }
        if (!(issuer_0.buffer instanceof ArrayBuffer && issuer_0.BYTES_PER_ELEMENT === 1 && issuer_0.length === 32)) {
          __compactRuntime.typeError('removeIssuer',
                                     'argument 1 (argument 2 as invoked from Typescript)',
                                     'hourmark.compact line 176 char 1',
                                     'Bytes<32>',
                                     issuer_0)
        }
        const context = __compactRuntime.copyCircuitContext(contextOrig_0);
        const partialProofData = {
          input: {
            value: _descriptor_0.toValue(issuer_0),
            alignment: _descriptor_0.alignment()
          },
          output: undefined,
          publicTranscript: [],
          privateTranscriptOutputs: []
        };
        const result_0 = await this._removeIssuer_0(context,
                                                    partialProofData,
                                                    issuer_0);
        partialProofData.output = { value: [], alignment: [] };
        __compactRuntime.finalizeCallProofData(context, partialProofData);
        return { result: result_0, context: context, gasCost: context.callContext.currentGasCost };
      },
      addAttestor: async (...args_1) => {
        if (args_1.length !== 2) {
          throw new __compactRuntime.CompactError(`addAttestor: expected 2 arguments (as invoked from Typescript), received ${args_1.length}`);
        }
        const contextOrig_0 = args_1[0];
        const attestor_0 = args_1[1];
        if (!(typeof(contextOrig_0) === 'object' && contextOrig_0.callContext.currentQueryContext != undefined)) {
          __compactRuntime.typeError('addAttestor',
                                     'argument 1 (as invoked from Typescript)',
                                     'hourmark.compact line 181 char 1',
                                     'CircuitContext',
                                     contextOrig_0)
        }
        if (!(attestor_0.buffer instanceof ArrayBuffer && attestor_0.BYTES_PER_ELEMENT === 1 && attestor_0.length === 32)) {
          __compactRuntime.typeError('addAttestor',
                                     'argument 1 (argument 2 as invoked from Typescript)',
                                     'hourmark.compact line 181 char 1',
                                     'Bytes<32>',
                                     attestor_0)
        }
        const context = __compactRuntime.copyCircuitContext(contextOrig_0);
        const partialProofData = {
          input: {
            value: _descriptor_0.toValue(attestor_0),
            alignment: _descriptor_0.alignment()
          },
          output: undefined,
          publicTranscript: [],
          privateTranscriptOutputs: []
        };
        const result_0 = await this._addAttestor_0(context,
                                                   partialProofData,
                                                   attestor_0);
        partialProofData.output = { value: [], alignment: [] };
        __compactRuntime.finalizeCallProofData(context, partialProofData);
        return { result: result_0, context: context, gasCost: context.callContext.currentGasCost };
      },
      removeAttestor: async (...args_1) => {
        if (args_1.length !== 2) {
          throw new __compactRuntime.CompactError(`removeAttestor: expected 2 arguments (as invoked from Typescript), received ${args_1.length}`);
        }
        const contextOrig_0 = args_1[0];
        const attestor_0 = args_1[1];
        if (!(typeof(contextOrig_0) === 'object' && contextOrig_0.callContext.currentQueryContext != undefined)) {
          __compactRuntime.typeError('removeAttestor',
                                     'argument 1 (as invoked from Typescript)',
                                     'hourmark.compact line 186 char 1',
                                     'CircuitContext',
                                     contextOrig_0)
        }
        if (!(attestor_0.buffer instanceof ArrayBuffer && attestor_0.BYTES_PER_ELEMENT === 1 && attestor_0.length === 32)) {
          __compactRuntime.typeError('removeAttestor',
                                     'argument 1 (argument 2 as invoked from Typescript)',
                                     'hourmark.compact line 186 char 1',
                                     'Bytes<32>',
                                     attestor_0)
        }
        const context = __compactRuntime.copyCircuitContext(contextOrig_0);
        const partialProofData = {
          input: {
            value: _descriptor_0.toValue(attestor_0),
            alignment: _descriptor_0.alignment()
          },
          output: undefined,
          publicTranscript: [],
          privateTranscriptOutputs: []
        };
        const result_0 = await this._removeAttestor_0(context,
                                                      partialProofData,
                                                      attestor_0);
        partialProofData.output = { value: [], alignment: [] };
        __compactRuntime.finalizeCallProofData(context, partialProofData);
        return { result: result_0, context: context, gasCost: context.callContext.currentGasCost };
      },
      issueCertificate: async (...args_1) => {
        if (args_1.length !== 2) {
          throw new __compactRuntime.CompactError(`issueCertificate: expected 2 arguments (as invoked from Typescript), received ${args_1.length}`);
        }
        const contextOrig_0 = args_1[0];
        const gc_0 = args_1[1];
        if (!(typeof(contextOrig_0) === 'object' && contextOrig_0.callContext.currentQueryContext != undefined)) {
          __compactRuntime.typeError('issueCertificate',
                                     'argument 1 (as invoked from Typescript)',
                                     'hourmark.compact line 197 char 1',
                                     'CircuitContext',
                                     contextOrig_0)
        }
        if (!(typeof(gc_0) === 'object' && gc_0.issuer.buffer instanceof ArrayBuffer && gc_0.issuer.BYTES_PER_ELEMENT === 1 && gc_0.issuer.length === 32 && gc_0.productionDevice.buffer instanceof ArrayBuffer && gc_0.productionDevice.BYTES_PER_ELEMENT === 1 && gc_0.productionDevice.length === 32 && typeof(gc_0.energySource) === 'number' && gc_0.energySource >= 0 && gc_0.energySource <= 9 && typeof(gc_0.productionHour) === 'bigint' && gc_0.productionHour >= 0n && gc_0.productionHour <= 4294967295n && typeof(gc_0.bundleQuantityWh) === 'bigint' && gc_0.bundleQuantityWh >= 0n && gc_0.bundleQuantityWh <= 4294967295n && gc_0.accountHolder.buffer instanceof ArrayBuffer && gc_0.accountHolder.BYTES_PER_ELEMENT === 1 && gc_0.accountHolder.length === 32 && gc_0.bundleSecret.buffer instanceof ArrayBuffer && gc_0.bundleSecret.BYTES_PER_ELEMENT === 1 && gc_0.bundleSecret.length === 32)) {
          __compactRuntime.typeError('issueCertificate',
                                     'argument 1 (argument 2 as invoked from Typescript)',
                                     'hourmark.compact line 197 char 1',
                                     'struct GranularCertificate<issuer: Bytes<32>, productionDevice: Bytes<32>, energySource: Enum<EnergySource, solar, wind, hydro, geothermal, biomass, nuclear, gas, coal, oil, other>, productionHour: Uint<0..4294967296>, bundleQuantityWh: Uint<0..4294967296>, accountHolder: Bytes<32>, bundleSecret: Bytes<32>>',
                                     gc_0)
        }
        const context = __compactRuntime.copyCircuitContext(contextOrig_0);
        const partialProofData = {
          input: {
            value: _descriptor_11.toValue(gc_0),
            alignment: _descriptor_11.alignment()
          },
          output: undefined,
          publicTranscript: [],
          privateTranscriptOutputs: []
        };
        const result_0 = await this._issueCertificate_0(context,
                                                        partialProofData,
                                                        gc_0);
        partialProofData.output = { value: [], alignment: [] };
        __compactRuntime.finalizeCallProofData(context, partialProofData);
        return { result: result_0, context: context, gasCost: context.callContext.currentGasCost };
      },
      issueCertificateBatch: async (...args_1) => {
        if (args_1.length !== 3) {
          throw new __compactRuntime.CompactError(`issueCertificateBatch: expected 3 arguments (as invoked from Typescript), received ${args_1.length}`);
        }
        const contextOrig_0 = args_1[0];
        const batch_0 = args_1[1];
        const count_0 = args_1[2];
        if (!(typeof(contextOrig_0) === 'object' && contextOrig_0.callContext.currentQueryContext != undefined)) {
          __compactRuntime.typeError('issueCertificateBatch',
                                     'argument 1 (as invoked from Typescript)',
                                     'hourmark.compact line 208 char 1',
                                     'CircuitContext',
                                     contextOrig_0)
        }
        if (!(Array.isArray(batch_0) && batch_0.length === 12 && batch_0.every((t) => typeof(t) === 'object' && t.issuer.buffer instanceof ArrayBuffer && t.issuer.BYTES_PER_ELEMENT === 1 && t.issuer.length === 32 && t.productionDevice.buffer instanceof ArrayBuffer && t.productionDevice.BYTES_PER_ELEMENT === 1 && t.productionDevice.length === 32 && typeof(t.energySource) === 'number' && t.energySource >= 0 && t.energySource <= 9 && typeof(t.productionHour) === 'bigint' && t.productionHour >= 0n && t.productionHour <= 4294967295n && typeof(t.bundleQuantityWh) === 'bigint' && t.bundleQuantityWh >= 0n && t.bundleQuantityWh <= 4294967295n && t.accountHolder.buffer instanceof ArrayBuffer && t.accountHolder.BYTES_PER_ELEMENT === 1 && t.accountHolder.length === 32 && t.bundleSecret.buffer instanceof ArrayBuffer && t.bundleSecret.BYTES_PER_ELEMENT === 1 && t.bundleSecret.length === 32))) {
          __compactRuntime.typeError('issueCertificateBatch',
                                     'argument 1 (argument 2 as invoked from Typescript)',
                                     'hourmark.compact line 208 char 1',
                                     'Vector<12, struct GranularCertificate<issuer: Bytes<32>, productionDevice: Bytes<32>, energySource: Enum<EnergySource, solar, wind, hydro, geothermal, biomass, nuclear, gas, coal, oil, other>, productionHour: Uint<0..4294967296>, bundleQuantityWh: Uint<0..4294967296>, accountHolder: Bytes<32>, bundleSecret: Bytes<32>>>',
                                     batch_0)
        }
        if (!(typeof(count_0) === 'bigint' && count_0 >= 0n && count_0 <= 255n)) {
          __compactRuntime.typeError('issueCertificateBatch',
                                     'argument 2 (argument 3 as invoked from Typescript)',
                                     'hourmark.compact line 208 char 1',
                                     'Uint<0..256>',
                                     count_0)
        }
        const context = __compactRuntime.copyCircuitContext(contextOrig_0);
        const partialProofData = {
          input: {
            value: _descriptor_12.toValue(batch_0).concat(_descriptor_6.toValue(count_0)),
            alignment: _descriptor_12.alignment().concat(_descriptor_6.alignment())
          },
          output: undefined,
          publicTranscript: [],
          privateTranscriptOutputs: []
        };
        const result_0 = await this._issueCertificateBatch_0(context,
                                                             partialProofData,
                                                             batch_0,
                                                             count_0);
        partialProofData.output = { value: [], alignment: [] };
        __compactRuntime.finalizeCallProofData(context, partialProofData);
        return { result: result_0, context: context, gasCost: context.callContext.currentGasCost };
      },
      attestMeterDay: async (...args_1) => {
        if (args_1.length !== 2) {
          throw new __compactRuntime.CompactError(`attestMeterDay: expected 2 arguments (as invoked from Typescript), received ${args_1.length}`);
        }
        const contextOrig_0 = args_1[0];
        const md_0 = args_1[1];
        if (!(typeof(contextOrig_0) === 'object' && contextOrig_0.callContext.currentQueryContext != undefined)) {
          __compactRuntime.typeError('attestMeterDay',
                                     'argument 1 (as invoked from Typescript)',
                                     'hourmark.compact line 224 char 1',
                                     'CircuitContext',
                                     contextOrig_0)
        }
        if (!(typeof(md_0) === 'object' && md_0.meteringPoint.buffer instanceof ArrayBuffer && md_0.meteringPoint.BYTES_PER_ELEMENT === 1 && md_0.meteringPoint.length === 32 && md_0.accountHolder.buffer instanceof ArrayBuffer && md_0.accountHolder.BYTES_PER_ELEMENT === 1 && md_0.accountHolder.length === 32 && typeof(md_0.startHour) === 'bigint' && md_0.startHour >= 0n && md_0.startHour <= 4294967295n && Array.isArray(md_0.loadWh) && md_0.loadWh.length === 24 && md_0.loadWh.every((t) => typeof(t) === 'bigint' && t >= 0n && t <= 4294967295n) && md_0.salt.buffer instanceof ArrayBuffer && md_0.salt.BYTES_PER_ELEMENT === 1 && md_0.salt.length === 32)) {
          __compactRuntime.typeError('attestMeterDay',
                                     'argument 1 (argument 2 as invoked from Typescript)',
                                     'hourmark.compact line 224 char 1',
                                     'struct MeterDay<meteringPoint: Bytes<32>, accountHolder: Bytes<32>, startHour: Uint<0..4294967296>, loadWh: Vector<24, Uint<0..4294967296>>, salt: Bytes<32>>',
                                     md_0)
        }
        const context = __compactRuntime.copyCircuitContext(contextOrig_0);
        const partialProofData = {
          input: {
            value: _descriptor_9.toValue(md_0),
            alignment: _descriptor_9.alignment()
          },
          output: undefined,
          publicTranscript: [],
          privateTranscriptOutputs: []
        };
        const result_0 = await this._attestMeterDay_0(context,
                                                      partialProofData,
                                                      md_0);
        partialProofData.output = { value: [], alignment: [] };
        __compactRuntime.finalizeCallProofData(context, partialProofData);
        return { result: result_0, context: context, gasCost: context.callContext.currentGasCost };
      },
      claimDay: async (...args_1) => {
        if (args_1.length !== 4) {
          throw new __compactRuntime.CompactError(`claimDay: expected 4 arguments (as invoked from Typescript), received ${args_1.length}`);
        }
        const contextOrig_0 = args_1[0];
        const startHour_0 = args_1[1];
        const matchBps_0 = args_1[2];
        const fullHours_0 = args_1[3];
        if (!(typeof(contextOrig_0) === 'object' && contextOrig_0.callContext.currentQueryContext != undefined)) {
          __compactRuntime.typeError('claimDay',
                                     'argument 1 (as invoked from Typescript)',
                                     'hourmark.compact line 242 char 1',
                                     'CircuitContext',
                                     contextOrig_0)
        }
        if (!(typeof(startHour_0) === 'bigint' && startHour_0 >= 0n && startHour_0 <= 4294967295n)) {
          __compactRuntime.typeError('claimDay',
                                     'argument 1 (argument 2 as invoked from Typescript)',
                                     'hourmark.compact line 242 char 1',
                                     'Uint<0..4294967296>',
                                     startHour_0)
        }
        if (!(typeof(matchBps_0) === 'bigint' && matchBps_0 >= 0n && matchBps_0 <= 65535n)) {
          __compactRuntime.typeError('claimDay',
                                     'argument 2 (argument 3 as invoked from Typescript)',
                                     'hourmark.compact line 242 char 1',
                                     'Uint<0..65536>',
                                     matchBps_0)
        }
        if (!(typeof(fullHours_0) === 'bigint' && fullHours_0 >= 0n && fullHours_0 <= 255n)) {
          __compactRuntime.typeError('claimDay',
                                     'argument 3 (argument 4 as invoked from Typescript)',
                                     'hourmark.compact line 242 char 1',
                                     'Uint<0..256>',
                                     fullHours_0)
        }
        const context = __compactRuntime.copyCircuitContext(contextOrig_0);
        const partialProofData = {
          input: {
            value: _descriptor_4.toValue(startHour_0).concat(_descriptor_5.toValue(matchBps_0).concat(_descriptor_6.toValue(fullHours_0))),
            alignment: _descriptor_4.alignment().concat(_descriptor_5.alignment().concat(_descriptor_6.alignment()))
          },
          output: undefined,
          publicTranscript: [],
          privateTranscriptOutputs: []
        };
        const result_0 = await this._claimDay_0(context,
                                                partialProofData,
                                                startHour_0,
                                                matchBps_0,
                                                fullHours_0);
        partialProofData.output = { value: [], alignment: [] };
        __compactRuntime.finalizeCallProofData(context, partialProofData);
        return { result: result_0, context: context, gasCost: context.callContext.currentGasCost };
      }
    };
    this.impureCircuits = {
      addIssuer: this.circuits.addIssuer,
      removeIssuer: this.circuits.removeIssuer,
      addAttestor: this.circuits.addAttestor,
      removeAttestor: this.circuits.removeAttestor,
      issueCertificate: this.circuits.issueCertificate,
      issueCertificateBatch: this.circuits.issueCertificateBatch,
      attestMeterDay: this.circuits.attestMeterDay,
      claimDay: this.circuits.claimDay
    };
    this.provableCircuits = {
      addIssuer: this.circuits.addIssuer,
      removeIssuer: this.circuits.removeIssuer,
      addAttestor: this.circuits.addAttestor,
      removeAttestor: this.circuits.removeAttestor,
      issueCertificate: this.circuits.issueCertificate,
      issueCertificateBatch: this.circuits.issueCertificateBatch,
      attestMeterDay: this.circuits.attestMeterDay,
      claimDay: this.circuits.claimDay
    };
  }
  async initialState(...args_0) {
    if (args_0.length !== 1) {
      throw new __compactRuntime.CompactError(`Contract state constructor: expected 1 argument (as invoked from Typescript), received ${args_0.length}`);
    }
    const constructorContext_0 = args_0[0];
    if (typeof(constructorContext_0) !== 'object') {
      throw new __compactRuntime.CompactError(`Contract state constructor: expected 'constructorContext' in argument 1 (as invoked from Typescript) to be an object`);
    }
    if (!('initialPrivateState' in constructorContext_0)) {
      throw new __compactRuntime.CompactError(`Contract state constructor: expected 'initialPrivateState' in argument 1 (as invoked from Typescript)`);
    }
    if (!('initialZswapLocalState' in constructorContext_0)) {
      throw new __compactRuntime.CompactError(`Contract state constructor: expected 'initialZswapLocalState' in argument 1 (as invoked from Typescript)`);
    }
    if (typeof(constructorContext_0.initialZswapLocalState) !== 'object') {
      throw new __compactRuntime.CompactError(`Contract state constructor: expected 'initialZswapLocalState' in argument 1 (as invoked from Typescript) to be an object`);
    }
    const state_0 = new __compactRuntime.ContractState();
    let stateValue_0 = __compactRuntime.StateValue.newArray();
    stateValue_0 = stateValue_0.arrayPush(__compactRuntime.StateValue.newNull());
    stateValue_0 = stateValue_0.arrayPush(__compactRuntime.StateValue.newNull());
    stateValue_0 = stateValue_0.arrayPush(__compactRuntime.StateValue.newNull());
    stateValue_0 = stateValue_0.arrayPush(__compactRuntime.StateValue.newNull());
    stateValue_0 = stateValue_0.arrayPush(__compactRuntime.StateValue.newNull());
    stateValue_0 = stateValue_0.arrayPush(__compactRuntime.StateValue.newNull());
    stateValue_0 = stateValue_0.arrayPush(__compactRuntime.StateValue.newNull());
    stateValue_0 = stateValue_0.arrayPush(__compactRuntime.StateValue.newNull());
    stateValue_0 = stateValue_0.arrayPush(__compactRuntime.StateValue.newNull());
    stateValue_0 = stateValue_0.arrayPush(__compactRuntime.StateValue.newNull());
    state_0.data = new __compactRuntime.ChargedState(stateValue_0);
    state_0.setOperation('addIssuer', new __compactRuntime.ContractOperation());
    state_0.setOperation('removeIssuer', new __compactRuntime.ContractOperation());
    state_0.setOperation('addAttestor', new __compactRuntime.ContractOperation());
    state_0.setOperation('removeAttestor', new __compactRuntime.ContractOperation());
    state_0.setOperation('issueCertificate', new __compactRuntime.ContractOperation());
    state_0.setOperation('issueCertificateBatch', new __compactRuntime.ContractOperation());
    state_0.setOperation('attestMeterDay', new __compactRuntime.ContractOperation());
    state_0.setOperation('claimDay', new __compactRuntime.ContractOperation());
    const context = __compactRuntime.createCircuitContext({circuitId: 'constructor', contractAddress: __compactRuntime.dummyContractAddress(), coinPublicKeyOrZswapState: constructorContext_0.initialZswapLocalState.coinPublicKey, contractState: state_0.data, privateState: constructorContext_0.initialPrivateState});
    const partialProofData = {
      input: { value: [], alignment: [] },
      output: undefined,
      publicTranscript: [],
      privateTranscriptOutputs: []
    };
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_6.toValue(0n),
                                                                                              alignment: _descriptor_6.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(new Uint8Array(32)),
                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } }]);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_6.toValue(1n),
                                                                                              alignment: _descriptor_6.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newMap(
                                                          new __compactRuntime.StateMap()
                                                        ).encode() } },
                                       { ins: { cached: false, n: 1 } }]);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_6.toValue(2n),
                                                                                              alignment: _descriptor_6.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newMap(
                                                          new __compactRuntime.StateMap()
                                                        ).encode() } },
                                       { ins: { cached: false, n: 1 } }]);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_6.toValue(3n),
                                                                                              alignment: _descriptor_6.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newArray()
                                                          .arrayPush(__compactRuntime.StateValue.newBoundedMerkleTree(
                                                                       new __compactRuntime.StateBoundedMerkleTree(16)
                                                                     )).arrayPush(__compactRuntime.StateValue.newCell({ value: _descriptor_19.toValue(0n),
                                                                                                                        alignment: _descriptor_19.alignment() })).arrayPush(__compactRuntime.StateValue.newMap(
                                                                                                                                                                              new __compactRuntime.StateMap()
                                                                                                                                                                            ))
                                                          .encode() } },
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(2n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { dup: { n: 2 } },
                                       { idx: { cached: false,
                                                pushPath: false,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(0n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       'root',
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newNull().encode() } },
                                       { ins: { cached: true, n: 2 } },
                                       { ins: { cached: false, n: 1 } }]);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_6.toValue(4n),
                                                                                              alignment: _descriptor_6.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newArray()
                                                          .arrayPush(__compactRuntime.StateValue.newBoundedMerkleTree(
                                                                       new __compactRuntime.StateBoundedMerkleTree(16)
                                                                     )).arrayPush(__compactRuntime.StateValue.newCell({ value: _descriptor_19.toValue(0n),
                                                                                                                        alignment: _descriptor_19.alignment() })).arrayPush(__compactRuntime.StateValue.newMap(
                                                                                                                                                                              new __compactRuntime.StateMap()
                                                                                                                                                                            ))
                                                          .encode() } },
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(2n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { dup: { n: 2 } },
                                       { idx: { cached: false,
                                                pushPath: false,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(0n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       'root',
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newNull().encode() } },
                                       { ins: { cached: true, n: 2 } },
                                       { ins: { cached: false, n: 1 } }]);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_6.toValue(5n),
                                                                                              alignment: _descriptor_6.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newMap(
                                                          new __compactRuntime.StateMap()
                                                        ).encode() } },
                                       { ins: { cached: false, n: 1 } }]);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_6.toValue(6n),
                                                                                              alignment: _descriptor_6.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newMap(
                                                          new __compactRuntime.StateMap()
                                                        ).encode() } },
                                       { ins: { cached: false, n: 1 } }]);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_6.toValue(7n),
                                                                                              alignment: _descriptor_6.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_19.toValue(0n),
                                                                                              alignment: _descriptor_19.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } }]);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_6.toValue(8n),
                                                                                              alignment: _descriptor_6.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_19.toValue(0n),
                                                                                              alignment: _descriptor_19.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } }]);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_6.toValue(9n),
                                                                                              alignment: _descriptor_6.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_19.toValue(0n),
                                                                                              alignment: _descriptor_19.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } }]);
    const tmp_0 = this._publicKey_0(this._callerSecret_0(context,
                                                         partialProofData));
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_6.toValue(0n),
                                                                                              alignment: _descriptor_6.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(tmp_0),
                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } }]);
    const tmp_1 = this._emptySlotLeaf_0();
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(3n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(0n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { dup: { n: 2 } },
                                       { idx: { cached: false,
                                                pushPath: false,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(1n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(tmp_1),
                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } },
                                       { ins: { cached: true, n: 1 } },
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(1n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { addi: { immediate: 1 } },
                                       { ins: { cached: true, n: 1 } },
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(2n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { dup: { n: 2 } },
                                       { idx: { cached: false,
                                                pushPath: false,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(0n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       'root',
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newNull().encode() } },
                                       { ins: { cached: false, n: 1 } },
                                       { ins: { cached: true, n: 2 } }]);
    state_0.data = new __compactRuntime.ChargedState(context.callContext.currentQueryContext.state.state);
    return {
      currentContractState: state_0,
      currentPrivateState: context.callContext.currentPrivateState,
      currentZswapLocalState: context.callContext.currentZswapLocalState
    }
  }
  _merkleTreePathRootNoLeafHash_0(path_0) {
    return { field:
               this._folder_0((...args_0) =>
                                this._merkleTreePathEntryRoot_0(...args_0),
                              this._degradeToTransient_0(path_0.leaf),
                              path_0.path) };
  }
  _merkleTreePathEntryRoot_0(recursiveDigest_0, entry_0) {
    const left_0 = entry_0.goes_left ? recursiveDigest_0 : entry_0.sibling.field;
    const right_0 = entry_0.goes_left ?
                    entry_0.sibling.field :
                    recursiveDigest_0;
    return this._transientHash_1([left_0, right_0]);
  }
  _transientHash_0(value_0) {
    const result_0 = __compactRuntime.transientHash(_descriptor_17, value_0);
    return result_0;
  }
  _transientHash_1(value_0) {
    const result_0 = __compactRuntime.transientHash(_descriptor_18, value_0);
    return result_0;
  }
  _transientCommit_0(value_0, rand_0) {
    const result_0 = __compactRuntime.transientCommit(_descriptor_11,
                                                      value_0,
                                                      rand_0);
    return result_0;
  }
  _transientCommit_1(value_0, rand_0) {
    const result_0 = __compactRuntime.transientCommit(_descriptor_9,
                                                      value_0,
                                                      rand_0);
    return result_0;
  }
  _persistentHash_0(value_0) {
    const result_0 = __compactRuntime.persistentHash(_descriptor_17, value_0);
    return result_0;
  }
  _degradeToTransient_0(x_0) {
    const result_0 = __compactRuntime.degradeToTransient(x_0);
    return result_0;
  }
  _upgradeFromTransient_0(x_0) {
    const result_0 = __compactRuntime.upgradeFromTransient(x_0);
    return result_0;
  }
  _callerSecret_0(context, partialProofData) {
    const witnessContext_0 = __compactRuntime.createWitnessContext(ledger(context.callContext.currentQueryContext.state), context.callContext.currentPrivateState, context.callContext.currentQueryContext.address);
    const [nextPrivateState_0, result_0] = this.witnesses.callerSecret(witnessContext_0);
    context.callContext.currentPrivateState = nextPrivateState_0;
    if (!(result_0.buffer instanceof ArrayBuffer && result_0.BYTES_PER_ELEMENT === 1 && result_0.length === 32)) {
      __compactRuntime.typeError('callerSecret',
                                 'return value',
                                 'hourmark.compact line 94 char 1',
                                 'Bytes<32>',
                                 result_0)
    }
    partialProofData.privateTranscriptOutputs.push({
      value: _descriptor_0.toValue(result_0),
      alignment: _descriptor_0.alignment()
    });
    return result_0;
  }
  _meterDay_0(context, partialProofData) {
    const witnessContext_0 = __compactRuntime.createWitnessContext(ledger(context.callContext.currentQueryContext.state), context.callContext.currentPrivateState, context.callContext.currentQueryContext.address);
    const [nextPrivateState_0, result_0] = this.witnesses.meterDay(witnessContext_0);
    context.callContext.currentPrivateState = nextPrivateState_0;
    if (!(typeof(result_0) === 'object' && result_0.meteringPoint.buffer instanceof ArrayBuffer && result_0.meteringPoint.BYTES_PER_ELEMENT === 1 && result_0.meteringPoint.length === 32 && result_0.accountHolder.buffer instanceof ArrayBuffer && result_0.accountHolder.BYTES_PER_ELEMENT === 1 && result_0.accountHolder.length === 32 && typeof(result_0.startHour) === 'bigint' && result_0.startHour >= 0n && result_0.startHour <= 4294967295n && Array.isArray(result_0.loadWh) && result_0.loadWh.length === 24 && result_0.loadWh.every((t) => typeof(t) === 'bigint' && t >= 0n && t <= 4294967295n) && result_0.salt.buffer instanceof ArrayBuffer && result_0.salt.BYTES_PER_ELEMENT === 1 && result_0.salt.length === 32)) {
      __compactRuntime.typeError('meterDay',
                                 'return value',
                                 'hourmark.compact line 95 char 1',
                                 'struct MeterDay<meteringPoint: Bytes<32>, accountHolder: Bytes<32>, startHour: Uint<0..4294967296>, loadWh: Vector<24, Uint<0..4294967296>>, salt: Bytes<32>>',
                                 result_0)
    }
    partialProofData.privateTranscriptOutputs.push({
      value: _descriptor_9.toValue(result_0),
      alignment: _descriptor_9.alignment()
    });
    return result_0;
  }
  _meterDayPath_0(context, partialProofData, leaf_0) {
    const witnessContext_0 = __compactRuntime.createWitnessContext(ledger(context.callContext.currentQueryContext.state), context.callContext.currentPrivateState, context.callContext.currentQueryContext.address);
    const [nextPrivateState_0, result_0] = this.witnesses.meterDayPath(witnessContext_0,
                                                                       leaf_0);
    context.callContext.currentPrivateState = nextPrivateState_0;
    if (!(typeof(result_0) === 'object' && result_0.leaf.buffer instanceof ArrayBuffer && result_0.leaf.BYTES_PER_ELEMENT === 1 && result_0.leaf.length === 32 && Array.isArray(result_0.path) && result_0.path.length === 16 && result_0.path.every((t) => typeof(t) === 'object' && typeof(t.sibling) === 'object' && typeof(t.sibling.field) === 'bigint' && t.sibling.field >= 0 && t.sibling.field <= __compactRuntime.MAX_FIELD && typeof(t.goes_left) === 'boolean'))) {
      __compactRuntime.typeError('meterDayPath',
                                 'return value',
                                 'hourmark.compact line 96 char 1',
                                 'struct MerkleTreePath<leaf: Bytes<32>, path: Vector<16, struct MerkleTreePathEntry<sibling: struct MerkleTreeDigest<field: Field>, goes_left: Boolean>>>',
                                 result_0)
    }
    partialProofData.privateTranscriptOutputs.push({
      value: _descriptor_15.toValue(result_0),
      alignment: _descriptor_15.alignment()
    });
    return result_0;
  }
  _certificateSlot_0(context, partialProofData, hour_0) {
    const witnessContext_0 = __compactRuntime.createWitnessContext(ledger(context.callContext.currentQueryContext.state), context.callContext.currentPrivateState, context.callContext.currentQueryContext.address);
    const [nextPrivateState_0, result_0] = this.witnesses.certificateSlot(witnessContext_0,
                                                                          hour_0);
    context.callContext.currentPrivateState = nextPrivateState_0;
    if (!(typeof(result_0) === 'object' && typeof(result_0.present) === 'boolean' && typeof(result_0.certificate) === 'object' && result_0.certificate.issuer.buffer instanceof ArrayBuffer && result_0.certificate.issuer.BYTES_PER_ELEMENT === 1 && result_0.certificate.issuer.length === 32 && result_0.certificate.productionDevice.buffer instanceof ArrayBuffer && result_0.certificate.productionDevice.BYTES_PER_ELEMENT === 1 && result_0.certificate.productionDevice.length === 32 && typeof(result_0.certificate.energySource) === 'number' && result_0.certificate.energySource >= 0 && result_0.certificate.energySource <= 9 && typeof(result_0.certificate.productionHour) === 'bigint' && result_0.certificate.productionHour >= 0n && result_0.certificate.productionHour <= 4294967295n && typeof(result_0.certificate.bundleQuantityWh) === 'bigint' && result_0.certificate.bundleQuantityWh >= 0n && result_0.certificate.bundleQuantityWh <= 4294967295n && result_0.certificate.accountHolder.buffer instanceof ArrayBuffer && result_0.certificate.accountHolder.BYTES_PER_ELEMENT === 1 && result_0.certificate.accountHolder.length === 32 && result_0.certificate.bundleSecret.buffer instanceof ArrayBuffer && result_0.certificate.bundleSecret.BYTES_PER_ELEMENT === 1 && result_0.certificate.bundleSecret.length === 32 && typeof(result_0.path) === 'object' && result_0.path.leaf.buffer instanceof ArrayBuffer && result_0.path.leaf.BYTES_PER_ELEMENT === 1 && result_0.path.leaf.length === 32 && Array.isArray(result_0.path.path) && result_0.path.path.length === 16 && result_0.path.path.every((t) => typeof(t) === 'object' && typeof(t.sibling) === 'object' && typeof(t.sibling.field) === 'bigint' && t.sibling.field >= 0 && t.sibling.field <= __compactRuntime.MAX_FIELD && typeof(t.goes_left) === 'boolean'))) {
      __compactRuntime.typeError('certificateSlot',
                                 'return value',
                                 'hourmark.compact line 97 char 1',
                                 'struct CertificateSlot<present: Boolean, certificate: struct GranularCertificate<issuer: Bytes<32>, productionDevice: Bytes<32>, energySource: Enum<EnergySource, solar, wind, hydro, geothermal, biomass, nuclear, gas, coal, oil, other>, productionHour: Uint<0..4294967296>, bundleQuantityWh: Uint<0..4294967296>, accountHolder: Bytes<32>, bundleSecret: Bytes<32>>, path: struct MerkleTreePath<leaf: Bytes<32>, path: Vector<16, struct MerkleTreePathEntry<sibling: struct MerkleTreeDigest<field: Field>, goes_left: Boolean>>>>',
                                 result_0)
    }
    partialProofData.privateTranscriptOutputs.push({
      value: _descriptor_16.toValue(result_0),
      alignment: _descriptor_16.alignment()
    });
    return result_0;
  }
  _publicKey_0(sk_0) {
    return this._persistentHash_0([new Uint8Array([104, 111, 117, 114, 109, 97, 114, 107, 58, 112, 107, 58, 118, 49, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
                                   sk_0]);
  }
  _certificateLeaf_0(gc_0) {
    return this._upgradeFromTransient_0(this._transientCommit_0(gc_0,
                                                                this._degradeToTransient_0(new Uint8Array([104, 111, 117, 114, 109, 97, 114, 107, 58, 103, 99, 58, 118, 49, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]))));
  }
  _certificateNullifier_0(gc_0) {
    return this._upgradeFromTransient_0(this._transientHash_0([new Uint8Array([104, 111, 117, 114, 109, 97, 114, 107, 58, 103, 99, 45, 110, 117, 108, 108, 58, 118, 49, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
                                                               gc_0.bundleSecret]));
  }
  _paddingNullifier_0(gc_0) {
    return this._upgradeFromTransient_0(this._transientHash_0([new Uint8Array([104, 111, 117, 114, 109, 97, 114, 107, 58, 112, 97, 100, 45, 110, 117, 108, 108, 58, 118, 49, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
                                                               gc_0.bundleSecret]));
  }
  _emptySlotLeaf_0() {
    return new Uint8Array([104, 111, 117, 114, 109, 97, 114, 107, 58, 101, 109, 112, 116, 121, 45, 115, 108, 111, 116, 58, 118, 49, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  }
  _merkleRoot_0(path_0) { return this._merkleTreePathRootNoLeafHash_0(path_0); }
  _isRenewable_0(source_0) {
    return source_0 === 0 || source_0 === 1 || source_0 === 2 || source_0 === 3
           ||
           source_0 === 4;
  }
  _meterDayLeaf_0(md_0) {
    return this._upgradeFromTransient_0(this._transientCommit_1(md_0,
                                                                this._degradeToTransient_0(new Uint8Array([104, 111, 117, 114, 109, 97, 114, 107, 58, 109, 100, 58, 118, 49, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]))));
  }
  _claimId_0(md_0) {
    return this._upgradeFromTransient_0(this._transientHash_0([new Uint8Array([104, 111, 117, 114, 109, 97, 114, 107, 58, 109, 100, 45, 110, 117, 108, 108, 58, 118, 49, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
                                                               md_0.salt]));
  }
  async _assertOperator_0(context, partialProofData) {
    __compactRuntime.assert(this._equal_0(this._publicKey_0(this._callerSecret_0(context,
                                                                                 partialProofData)),
                                          _descriptor_0.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                                    partialProofData,
                                                                                                    [
                                                                                                     { dup: { n: 0 } },
                                                                                                     { idx: { cached: false,
                                                                                                              pushPath: false,
                                                                                                              path: [
                                                                                                                     { tag: 'value',
                                                                                                                       value: { value: _descriptor_6.toValue(0n),
                                                                                                                                alignment: _descriptor_6.alignment() } }] } },
                                                                                                     { popeq: { cached: false,
                                                                                                                result: undefined } }]).value)),
                            'caller is not the operator');
    return [];
  }
  async _addIssuer_0(context, partialProofData, issuer_0) {
    await this._assertOperator_0(context, partialProofData);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(1n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(issuer_0),
                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newNull().encode() } },
                                       { ins: { cached: false, n: 1 } },
                                       { ins: { cached: true, n: 1 } }]);
    return [];
  }
  async _removeIssuer_0(context, partialProofData, issuer_0) {
    await this._assertOperator_0(context, partialProofData);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(1n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(issuer_0),
                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                       { rem: { cached: false } },
                                       { ins: { cached: true, n: 1 } }]);
    return [];
  }
  async _addAttestor_0(context, partialProofData, attestor_0) {
    await this._assertOperator_0(context, partialProofData);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(2n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(attestor_0),
                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newNull().encode() } },
                                       { ins: { cached: false, n: 1 } },
                                       { ins: { cached: true, n: 1 } }]);
    return [];
  }
  async _removeAttestor_0(context, partialProofData, attestor_0) {
    await this._assertOperator_0(context, partialProofData);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(2n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(attestor_0),
                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                       { rem: { cached: false } },
                                       { ins: { cached: true, n: 1 } }]);
    return [];
  }
  async _issueCertificate_0(context, partialProofData, gc_0) {
    const me_0 = this._publicKey_0(this._callerSecret_0(context,
                                                        partialProofData));
    __compactRuntime.assert(_descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                      partialProofData,
                                                                                      [
                                                                                       { dup: { n: 0 } },
                                                                                       { idx: { cached: false,
                                                                                                pushPath: false,
                                                                                                path: [
                                                                                                       { tag: 'value',
                                                                                                         value: { value: _descriptor_6.toValue(1n),
                                                                                                                  alignment: _descriptor_6.alignment() } }] } },
                                                                                       { push: { storage: false,
                                                                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(me_0),
                                                                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                                                                       'member',
                                                                                       { popeq: { cached: true,
                                                                                                  result: undefined } }]).value),
                            'caller is not a registered issuer');
    __compactRuntime.assert(this._equal_1(gc_0.issuer, me_0),
                            'certificate must name the issuing caller');
    let t_0;
    __compactRuntime.assert((t_0 = gc_0.bundleQuantityWh, t_0 > 0n),
                            'bundle quantity must be positive');
    const tmp_0 = this._certificateLeaf_0(gc_0);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(3n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(0n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { dup: { n: 2 } },
                                       { idx: { cached: false,
                                                pushPath: false,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(1n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(tmp_0),
                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } },
                                       { ins: { cached: true, n: 1 } },
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(1n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { addi: { immediate: 1 } },
                                       { ins: { cached: true, n: 1 } },
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(2n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { dup: { n: 2 } },
                                       { idx: { cached: false,
                                                pushPath: false,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(0n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       'root',
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newNull().encode() } },
                                       { ins: { cached: false, n: 1 } },
                                       { ins: { cached: true, n: 2 } }]);
    const tmp_1 = 1n;
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(7n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { addi: { immediate: parseInt(__compactRuntime.valueToBigInt(
                                                              { value: _descriptor_5.toValue(tmp_1),
                                                                alignment: _descriptor_5.alignment() }
                                                                .value
                                                            )) } },
                                       { ins: { cached: true, n: 1 } }]);
    return [];
  }
  async _issueCertificateBatch_0(context, partialProofData, batch_0, count_0) {
    const me_0 = this._publicKey_0(this._callerSecret_0(context,
                                                        partialProofData));
    __compactRuntime.assert(_descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                      partialProofData,
                                                                                      [
                                                                                       { dup: { n: 0 } },
                                                                                       { idx: { cached: false,
                                                                                                pushPath: false,
                                                                                                path: [
                                                                                                       { tag: 'value',
                                                                                                         value: { value: _descriptor_6.toValue(1n),
                                                                                                                  alignment: _descriptor_6.alignment() } }] } },
                                                                                       { push: { storage: false,
                                                                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(me_0),
                                                                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                                                                       'member',
                                                                                       { popeq: { cached: true,
                                                                                                  result: undefined } }]).value),
                            'caller is not a registered issuer');
    const n_0 = count_0;
    __compactRuntime.assert(n_0 > 0n && n_0 <= 12n, 'batch size must be 1 to 12');
    await this._folder_1(context,
                         partialProofData,
                         (async (context, partialProofData, t_0, i_0) =>
                          {
                            if (i_0 < n_0) {
                              const gc_0 = batch_0[i_0];
                              __compactRuntime.assert(this._equal_2(gc_0.issuer,
                                                                    me_0),
                                                      'certificate must name the issuing caller');
                              let t_1;
                              __compactRuntime.assert((t_1 = gc_0.bundleQuantityWh,
                                                       t_1 > 0n),
                                                      'bundle quantity must be positive');
                              const tmp_0 = this._certificateLeaf_0(gc_0);
                              __compactRuntime.queryLedgerState(context,
                                                                partialProofData,
                                                                [
                                                                 { idx: { cached: false,
                                                                          pushPath: true,
                                                                          path: [
                                                                                 { tag: 'value',
                                                                                   value: { value: _descriptor_6.toValue(3n),
                                                                                            alignment: _descriptor_6.alignment() } }] } },
                                                                 { idx: { cached: false,
                                                                          pushPath: true,
                                                                          path: [
                                                                                 { tag: 'value',
                                                                                   value: { value: _descriptor_6.toValue(0n),
                                                                                            alignment: _descriptor_6.alignment() } }] } },
                                                                 { dup: { n: 2 } },
                                                                 { idx: { cached: false,
                                                                          pushPath: false,
                                                                          path: [
                                                                                 { tag: 'value',
                                                                                   value: { value: _descriptor_6.toValue(1n),
                                                                                            alignment: _descriptor_6.alignment() } }] } },
                                                                 { push: { storage: true,
                                                                           value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(tmp_0),
                                                                                                                        alignment: _descriptor_0.alignment() }).encode() } },
                                                                 { ins: { cached: false,
                                                                          n: 1 } },
                                                                 { ins: { cached: true,
                                                                          n: 1 } },
                                                                 { idx: { cached: false,
                                                                          pushPath: true,
                                                                          path: [
                                                                                 { tag: 'value',
                                                                                   value: { value: _descriptor_6.toValue(1n),
                                                                                            alignment: _descriptor_6.alignment() } }] } },
                                                                 { addi: { immediate: 1 } },
                                                                 { ins: { cached: true,
                                                                          n: 1 } },
                                                                 { idx: { cached: false,
                                                                          pushPath: true,
                                                                          path: [
                                                                                 { tag: 'value',
                                                                                   value: { value: _descriptor_6.toValue(2n),
                                                                                            alignment: _descriptor_6.alignment() } }] } },
                                                                 { dup: { n: 2 } },
                                                                 { idx: { cached: false,
                                                                          pushPath: false,
                                                                          path: [
                                                                                 { tag: 'value',
                                                                                   value: { value: _descriptor_6.toValue(0n),
                                                                                            alignment: _descriptor_6.alignment() } }] } },
                                                                 'root',
                                                                 { push: { storage: true,
                                                                           value: __compactRuntime.StateValue.newNull().encode() } },
                                                                 { ins: { cached: false,
                                                                          n: 1 } },
                                                                 { ins: { cached: true,
                                                                          n: 2 } }]);
                            }
                            return t_0;
                          }),
                         [],
                         [0n, 1n, 2n, 3n, 4n, 5n, 6n, 7n, 8n, 9n, 10n, 11n]);
    const tmp_1 = n_0;
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(7n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { addi: { immediate: parseInt(__compactRuntime.valueToBigInt(
                                                              { value: _descriptor_5.toValue(tmp_1),
                                                                alignment: _descriptor_5.alignment() }
                                                                .value
                                                            )) } },
                                       { ins: { cached: true, n: 1 } }]);
    return [];
  }
  async _attestMeterDay_0(context, partialProofData, md_0) {
    const me_0 = this._publicKey_0(this._callerSecret_0(context,
                                                        partialProofData));
    __compactRuntime.assert(_descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                      partialProofData,
                                                                                      [
                                                                                       { dup: { n: 0 } },
                                                                                       { idx: { cached: false,
                                                                                                pushPath: false,
                                                                                                path: [
                                                                                                       { tag: 'value',
                                                                                                         value: { value: _descriptor_6.toValue(2n),
                                                                                                                  alignment: _descriptor_6.alignment() } }] } },
                                                                                       { push: { storage: false,
                                                                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(me_0),
                                                                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                                                                       'member',
                                                                                       { popeq: { cached: true,
                                                                                                  result: undefined } }]).value),
                            'caller is not a registered attestor');
    const tmp_0 = this._meterDayLeaf_0(md_0);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(4n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(0n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { dup: { n: 2 } },
                                       { idx: { cached: false,
                                                pushPath: false,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(1n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(tmp_0),
                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } },
                                       { ins: { cached: true, n: 1 } },
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(1n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { addi: { immediate: 1 } },
                                       { ins: { cached: true, n: 1 } },
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(2n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { dup: { n: 2 } },
                                       { idx: { cached: false,
                                                pushPath: false,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(0n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       'root',
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newNull().encode() } },
                                       { ins: { cached: false, n: 1 } },
                                       { ins: { cached: true, n: 2 } }]);
    const tmp_1 = 1n;
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(8n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { addi: { immediate: parseInt(__compactRuntime.valueToBigInt(
                                                              { value: _descriptor_5.toValue(tmp_1),
                                                                alignment: _descriptor_5.alignment() }
                                                                .value
                                                            )) } },
                                       { ins: { cached: true, n: 1 } }]);
    return [];
  }
  _minWh_0(a_0, b_0) { if (a_0 < b_0) { return a_0; } else { return b_0; } }
  async _claimDay_0(context,
                    partialProofData,
                    startHour_0,
                    matchBps_0,
                    fullHours_0)
  {
    const sk_0 = this._callerSecret_0(context, partialProofData);
    const me_0 = this._publicKey_0(sk_0);
    const md_0 = this._meterDay_0(context, partialProofData);
    __compactRuntime.assert(this._equal_3(md_0.accountHolder, me_0),
                            'meter-day belongs to another account');
    __compactRuntime.assert(md_0.startHour === startHour_0,
                            'meter-day is for another period');
    const mdLeaf_0 = this._meterDayLeaf_0(md_0);
    const mdPath_0 = this._meterDayPath_0(context, partialProofData, mdLeaf_0);
    __compactRuntime.assert(this._equal_4(mdPath_0.leaf, mdLeaf_0),
                            'meter-day path is for another leaf');
    let tmp_0;
    __compactRuntime.assert((tmp_0 = this._merkleTreePathRootNoLeafHash_0(mdPath_0),
                             _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                       partialProofData,
                                                                                       [
                                                                                        { dup: { n: 0 } },
                                                                                        { idx: { cached: false,
                                                                                                 pushPath: false,
                                                                                                 path: [
                                                                                                        { tag: 'value',
                                                                                                          value: { value: _descriptor_6.toValue(4n),
                                                                                                                   alignment: _descriptor_6.alignment() } }] } },
                                                                                        { idx: { cached: false,
                                                                                                 pushPath: false,
                                                                                                 path: [
                                                                                                        { tag: 'value',
                                                                                                          value: { value: _descriptor_6.toValue(2n),
                                                                                                                   alignment: _descriptor_6.alignment() } }] } },
                                                                                        { push: { storage: false,
                                                                                                  value: __compactRuntime.StateValue.newCell({ value: _descriptor_2.toValue(tmp_0),
                                                                                                                                               alignment: _descriptor_2.alignment() }).encode() } },
                                                                                        'member',
                                                                                        { popeq: { cached: true,
                                                                                                   result: undefined } }]).value)),
                            'meter-day is not attested');
    const id_0 = this._claimId_0(md_0);
    __compactRuntime.assert(!_descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                       partialProofData,
                                                                                       [
                                                                                        { dup: { n: 0 } },
                                                                                        { idx: { cached: false,
                                                                                                 pushPath: false,
                                                                                                 path: [
                                                                                                        { tag: 'value',
                                                                                                          value: { value: _descriptor_6.toValue(6n),
                                                                                                                   alignment: _descriptor_6.alignment() } }] } },
                                                                                        { push: { storage: false,
                                                                                                  value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(id_0),
                                                                                                                                               alignment: _descriptor_0.alignment() }).encode() } },
                                                                                        'member',
                                                                                        { popeq: { cached: true,
                                                                                                   result: undefined } }]).value),
                            'meter-day already claimed');
    const matched_0 = await this._mapper_0(context,
                                           partialProofData,
                                           (async (context,
                                                   partialProofData,
                                                   hour_0,
                                                   load_0) =>
                                            {
                                              const slot_0 = this._certificateSlot_0(context,
                                                                                     partialProofData,
                                                                                     hour_0);
                                              const gc_0 = slot_0.certificate;
                                              const leaf_0 = this._certificateLeaf_0(gc_0);
                                              const root_0 = this._merkleTreePathRootNoLeafHash_0(slot_0.path);
                                              __compactRuntime.assert(_descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                                                                partialProofData,
                                                                                                                                [
                                                                                                                                 { dup: { n: 0 } },
                                                                                                                                 { idx: { cached: false,
                                                                                                                                          pushPath: false,
                                                                                                                                          path: [
                                                                                                                                                 { tag: 'value',
                                                                                                                                                   value: { value: _descriptor_6.toValue(3n),
                                                                                                                                                            alignment: _descriptor_6.alignment() } }] } },
                                                                                                                                 { idx: { cached: false,
                                                                                                                                          pushPath: false,
                                                                                                                                          path: [
                                                                                                                                                 { tag: 'value',
                                                                                                                                                   value: { value: _descriptor_6.toValue(2n),
                                                                                                                                                            alignment: _descriptor_6.alignment() } }] } },
                                                                                                                                 { push: { storage: false,
                                                                                                                                           value: __compactRuntime.StateValue.newCell({ value: _descriptor_2.toValue(root_0),
                                                                                                                                                                                        alignment: _descriptor_2.alignment() }).encode() } },
                                                                                                                                 'member',
                                                                                                                                 { popeq: { cached: true,
                                                                                                                                            result: undefined } }]).value),
                                                                      'certificate path has an unknown root');
                                              __compactRuntime.assert(!slot_0.present
                                                                      ||
                                                                      this._equal_5(slot_0.path.leaf,
                                                                                    leaf_0),
                                                                      'certificate path is for another leaf');
                                              __compactRuntime.assert(!slot_0.present
                                                                      ||
                                                                      this._equal_6(gc_0.accountHolder,
                                                                                    me_0),
                                                                      'certificate belongs to another account');
                                              __compactRuntime.assert(!slot_0.present
                                                                      ||
                                                                      gc_0.productionHour
                                                                      ===
                                                                      ((t1) => {
                                                                        if (t1 > 4294967295n) {
                                                                          throw new __compactRuntime.CompactError('hourmark.compact line 267 char 50: cast from Field or Uint value to smaller Uint value failed: ' + t1 + ' is greater than 4294967295');
                                                                        }
                                                                        return t1;
                                                                      })(startHour_0
                                                                         +
                                                                         hour_0),
                                                                      'certificate is for another hour');
                                              __compactRuntime.assert(!slot_0.present
                                                                      ||
                                                                      this._isRenewable_0(gc_0.energySource),
                                                                      'certificate is not from a renewable source');
                                              const nul_0 = slot_0.present ?
                                                            this._certificateNullifier_0(gc_0)
                                                            :
                                                            this._paddingNullifier_0(gc_0);
                                              __compactRuntime.assert(!_descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                                                                 partialProofData,
                                                                                                                                 [
                                                                                                                                  { dup: { n: 0 } },
                                                                                                                                  { idx: { cached: false,
                                                                                                                                           pushPath: false,
                                                                                                                                           path: [
                                                                                                                                                  { tag: 'value',
                                                                                                                                                    value: { value: _descriptor_6.toValue(5n),
                                                                                                                                                             alignment: _descriptor_6.alignment() } }] } },
                                                                                                                                  { push: { storage: false,
                                                                                                                                            value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(nul_0),
                                                                                                                                                                                         alignment: _descriptor_0.alignment() }).encode() } },
                                                                                                                                  'member',
                                                                                                                                  { popeq: { cached: true,
                                                                                                                                             result: undefined } }]).value),
                                                                      'certificate already claimed');
                                              __compactRuntime.queryLedgerState(context,
                                                                                partialProofData,
                                                                                [
                                                                                 { idx: { cached: false,
                                                                                          pushPath: true,
                                                                                          path: [
                                                                                                 { tag: 'value',
                                                                                                   value: { value: _descriptor_6.toValue(5n),
                                                                                                            alignment: _descriptor_6.alignment() } }] } },
                                                                                 { push: { storage: false,
                                                                                           value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(nul_0),
                                                                                                                                        alignment: _descriptor_0.alignment() }).encode() } },
                                                                                 { push: { storage: true,
                                                                                           value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(id_0),
                                                                                                                                        alignment: _descriptor_0.alignment() }).encode() } },
                                                                                 { ins: { cached: false,
                                                                                          n: 1 } },
                                                                                 { ins: { cached: true,
                                                                                          n: 1 } }]);
                                              if (slot_0.present) {
                                                return this._minWh_0(load_0,
                                                                     gc_0.bundleQuantityWh);
                                              } else {
                                                return 0n;
                                              }
                                            }),
                                           [0n,
                                            1n,
                                            2n,
                                            3n,
                                            4n,
                                            5n,
                                            6n,
                                            7n,
                                            8n,
                                            9n,
                                            10n,
                                            11n,
                                            12n,
                                            13n,
                                            14n,
                                            15n,
                                            16n,
                                            17n,
                                            18n,
                                            19n,
                                            20n,
                                            21n,
                                            22n,
                                            23n],
                                           md_0.loadWh);
    const totalLoad_0 = await this._folder_2(context,
                                             partialProofData,
                                             (async (context,
                                                     partialProofData,
                                                     acc_0,
                                                     x_0) =>
                                              {
                                                return ((t1) => {
                                                         if (t1 > 18446744073709551615n) {
                                                           throw new __compactRuntime.CompactError('hourmark.compact line 277 char 68: cast from Field or Uint value to smaller Uint value failed: ' + t1 + ' is greater than 18446744073709551615');
                                                         }
                                                         return t1;
                                                       })(acc_0 + x_0);
                                              }),
                                             0n,
                                             md_0.loadWh);
    const totalMatched_0 = await this._folder_3(context,
                                                partialProofData,
                                                (async (context,
                                                        partialProofData,
                                                        acc_1,
                                                        x_1) =>
                                                 {
                                                   return ((t1) => {
                                                            if (t1 > 18446744073709551615n) {
                                                              throw new __compactRuntime.CompactError('hourmark.compact line 279 char 71: cast from Field or Uint value to smaller Uint value failed: ' + t1 + ' is greater than 18446744073709551615');
                                                            }
                                                            return t1;
                                                          })(acc_1 + x_1);
                                                 }),
                                                0n,
                                                matched_0);
    const fullFlags_0 = await this._mapper_1(context,
                                             partialProofData,
                                             (async (context,
                                                     partialProofData,
                                                     m_0,
                                                     load_1) =>
                                              {
                                                if (m_0 === load_1) {
                                                  return 1n;
                                                } else {
                                                  return 0n;
                                                }
                                              }),
                                             matched_0,
                                             md_0.loadWh);
    const full_0 = await this._folder_4(context,
                                        partialProofData,
                                        (async (context,
                                                partialProofData,
                                                acc_2,
                                                x_2) =>
                                         {
                                           return ((t1) => {
                                                    if (t1 > 255n) {
                                                      throw new __compactRuntime.CompactError('hourmark.compact line 283 char 60: cast from Field or Uint value to smaller Uint value failed: ' + t1 + ' is greater than 255');
                                                    }
                                                    return t1;
                                                  })(acc_2 + x_2);
                                         }),
                                        0n,
                                        fullFlags_0);
    __compactRuntime.assert(totalLoad_0 > 0n, 'meter-day has no consumption');
    __compactRuntime.assert(matchBps_0 <= 10000n, 'match is above 100%');
    let t_0;
    __compactRuntime.assert((t_0 = matchBps_0 * totalLoad_0,
                             t_0 <= totalMatched_0 * 10000n),
                            'match is overstated');
    let t_1;
    __compactRuntime.assert((t_1 = totalMatched_0 * 10000n,
                             t_1 < (matchBps_0 + 1n) * totalLoad_0),
                            'match is understated');
    __compactRuntime.assert(full_0 === fullHours_0, 'full-hour count is wrong');
    const tmp_1 = { claimant: me_0,
                    startHour: startHour_0,
                    matchBps: matchBps_0,
                    fullHours: fullHours_0 };
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(6n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(id_0),
                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_7.toValue(tmp_1),
                                                                                              alignment: _descriptor_7.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } },
                                       { ins: { cached: true, n: 1 } }]);
    const tmp_2 = 1n;
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_6.toValue(9n),
                                                                  alignment: _descriptor_6.alignment() } }] } },
                                       { addi: { immediate: parseInt(__compactRuntime.valueToBigInt(
                                                              { value: _descriptor_5.toValue(tmp_2),
                                                                alignment: _descriptor_5.alignment() }
                                                                .value
                                                            )) } },
                                       { ins: { cached: true, n: 1 } }]);
    return [];
  }
  _folder_0(f, x, a0) {
    for (let i = 0; i < 16; i++) { x = f(x, a0[i]); }
    return x;
  }
  _equal_0(x0, y0) {
    if (!x0.every((x, i) => y0[i] === x)) { return false; }
    return true;
  }
  _equal_1(x0, y0) {
    if (!x0.every((x, i) => y0[i] === x)) { return false; }
    return true;
  }
  _equal_2(x0, y0) {
    if (!x0.every((x, i) => y0[i] === x)) { return false; }
    return true;
  }
  async _folder_1(context, partialProofData, f, x, a0) {
    for (let i = 0; i < 12; i++) { x = await f(context, partialProofData, x, a0[i]); }
    return x;
  }
  _equal_3(x0, y0) {
    if (!x0.every((x, i) => y0[i] === x)) { return false; }
    return true;
  }
  _equal_4(x0, y0) {
    if (!x0.every((x, i) => y0[i] === x)) { return false; }
    return true;
  }
  _equal_5(x0, y0) {
    if (!x0.every((x, i) => y0[i] === x)) { return false; }
    return true;
  }
  _equal_6(x0, y0) {
    if (!x0.every((x, i) => y0[i] === x)) { return false; }
    return true;
  }
  async _mapper_0(context, partialProofData, f, a0, a1) {
    let a = [];
    for (let i = 0; i < 24; i++) { a[i] = await f(context, partialProofData, a0[i], a1[i]); }
    return a;
  }
  async _folder_2(context, partialProofData, f, x, a0) {
    for (let i = 0; i < 24; i++) { x = await f(context, partialProofData, x, a0[i]); }
    return x;
  }
  async _folder_3(context, partialProofData, f, x, a0) {
    for (let i = 0; i < 24; i++) { x = await f(context, partialProofData, x, a0[i]); }
    return x;
  }
  async _mapper_1(context, partialProofData, f, a0, a1) {
    let a = [];
    for (let i = 0; i < 24; i++) { a[i] = await f(context, partialProofData, a0[i], a1[i]); }
    return a;
  }
  async _folder_4(context, partialProofData, f, x, a0) {
    for (let i = 0; i < 24; i++) { x = await f(context, partialProofData, x, a0[i]); }
    return x;
  }
}
export function ledger(stateOrChargedState) {
  const state = stateOrChargedState instanceof __compactRuntime.StateValue ? stateOrChargedState : stateOrChargedState.state;
  const chargedState = stateOrChargedState instanceof __compactRuntime.StateValue ? new __compactRuntime.ChargedState(stateOrChargedState) : stateOrChargedState;
  const context = {
    callContext: { currentQueryContext: new __compactRuntime.QueryContext(chargedState, __compactRuntime.dummyContractAddress()), currentGasCost: __compactRuntime.emptyRunningCost() },
    costModel: __compactRuntime.CostModel.initialCostModel()
  };
  const partialProofData = {
    input: { value: [], alignment: [] },
    output: undefined,
    publicTranscript: [],
    privateTranscriptOutputs: []
  };
  return {
    get operator() {
      return _descriptor_0.fromValue(__compactRuntime.queryLedgerState(context,
                                                                       partialProofData,
                                                                       [
                                                                        { dup: { n: 0 } },
                                                                        { idx: { cached: false,
                                                                                 pushPath: false,
                                                                                 path: [
                                                                                        { tag: 'value',
                                                                                          value: { value: _descriptor_6.toValue(0n),
                                                                                                   alignment: _descriptor_6.alignment() } }] } },
                                                                        { popeq: { cached: false,
                                                                                   result: undefined } }]).value);
    },
    issuers: {
      isEmpty(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`isEmpty: expected 0 arguments, received ${args_0.length}`);
        }
        return _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_6.toValue(1n),
                                                                                                     alignment: _descriptor_6.alignment() } }] } },
                                                                          'size',
                                                                          { push: { storage: false,
                                                                                    value: __compactRuntime.StateValue.newCell({ value: _descriptor_19.toValue(0n),
                                                                                                                                 alignment: _descriptor_19.alignment() }).encode() } },
                                                                          'eq',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      size(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`size: expected 0 arguments, received ${args_0.length}`);
        }
        return _descriptor_19.fromValue(__compactRuntime.queryLedgerState(context,
                                                                          partialProofData,
                                                                          [
                                                                           { dup: { n: 0 } },
                                                                           { idx: { cached: false,
                                                                                    pushPath: false,
                                                                                    path: [
                                                                                           { tag: 'value',
                                                                                             value: { value: _descriptor_6.toValue(1n),
                                                                                                      alignment: _descriptor_6.alignment() } }] } },
                                                                           'size',
                                                                           { popeq: { cached: true,
                                                                                      result: undefined } }]).value);
      },
      member(...args_0) {
        if (args_0.length !== 1) {
          throw new __compactRuntime.CompactError(`member: expected 1 argument, received ${args_0.length}`);
        }
        const elem_0 = args_0[0];
        if (!(elem_0.buffer instanceof ArrayBuffer && elem_0.BYTES_PER_ELEMENT === 1 && elem_0.length === 32)) {
          __compactRuntime.typeError('member',
                                     'argument 1',
                                     'hourmark.compact line 72 char 1',
                                     'Bytes<32>',
                                     elem_0)
        }
        return _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_6.toValue(1n),
                                                                                                     alignment: _descriptor_6.alignment() } }] } },
                                                                          { push: { storage: false,
                                                                                    value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(elem_0),
                                                                                                                                 alignment: _descriptor_0.alignment() }).encode() } },
                                                                          'member',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      [Symbol.iterator](...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`iter: expected 0 arguments, received ${args_0.length}`);
        }
        const self_0 = state.asArray()[1];
        return self_0.asMap().keys().map((elem) => _descriptor_0.fromValue(elem.value))[Symbol.iterator]();
      }
    },
    attestors: {
      isEmpty(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`isEmpty: expected 0 arguments, received ${args_0.length}`);
        }
        return _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_6.toValue(2n),
                                                                                                     alignment: _descriptor_6.alignment() } }] } },
                                                                          'size',
                                                                          { push: { storage: false,
                                                                                    value: __compactRuntime.StateValue.newCell({ value: _descriptor_19.toValue(0n),
                                                                                                                                 alignment: _descriptor_19.alignment() }).encode() } },
                                                                          'eq',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      size(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`size: expected 0 arguments, received ${args_0.length}`);
        }
        return _descriptor_19.fromValue(__compactRuntime.queryLedgerState(context,
                                                                          partialProofData,
                                                                          [
                                                                           { dup: { n: 0 } },
                                                                           { idx: { cached: false,
                                                                                    pushPath: false,
                                                                                    path: [
                                                                                           { tag: 'value',
                                                                                             value: { value: _descriptor_6.toValue(2n),
                                                                                                      alignment: _descriptor_6.alignment() } }] } },
                                                                           'size',
                                                                           { popeq: { cached: true,
                                                                                      result: undefined } }]).value);
      },
      member(...args_0) {
        if (args_0.length !== 1) {
          throw new __compactRuntime.CompactError(`member: expected 1 argument, received ${args_0.length}`);
        }
        const elem_0 = args_0[0];
        if (!(elem_0.buffer instanceof ArrayBuffer && elem_0.BYTES_PER_ELEMENT === 1 && elem_0.length === 32)) {
          __compactRuntime.typeError('member',
                                     'argument 1',
                                     'hourmark.compact line 73 char 1',
                                     'Bytes<32>',
                                     elem_0)
        }
        return _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_6.toValue(2n),
                                                                                                     alignment: _descriptor_6.alignment() } }] } },
                                                                          { push: { storage: false,
                                                                                    value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(elem_0),
                                                                                                                                 alignment: _descriptor_0.alignment() }).encode() } },
                                                                          'member',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      [Symbol.iterator](...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`iter: expected 0 arguments, received ${args_0.length}`);
        }
        const self_0 = state.asArray()[2];
        return self_0.asMap().keys().map((elem) => _descriptor_0.fromValue(elem.value))[Symbol.iterator]();
      }
    },
    certificates: {
      isFull(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`isFull: expected 0 arguments, received ${args_0.length}`);
        }
        return _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_6.toValue(3n),
                                                                                                     alignment: _descriptor_6.alignment() } }] } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_6.toValue(1n),
                                                                                                     alignment: _descriptor_6.alignment() } }] } },
                                                                          { push: { storage: false,
                                                                                    value: __compactRuntime.StateValue.newCell({ value: _descriptor_19.toValue(65536n),
                                                                                                                                 alignment: _descriptor_19.alignment() }).encode() } },
                                                                          'lt',
                                                                          'neg',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      checkRoot(...args_0) {
        if (args_0.length !== 1) {
          throw new __compactRuntime.CompactError(`checkRoot: expected 1 argument, received ${args_0.length}`);
        }
        const rt_0 = args_0[0];
        if (!(typeof(rt_0) === 'object' && typeof(rt_0.field) === 'bigint' && rt_0.field >= 0 && rt_0.field <= __compactRuntime.MAX_FIELD)) {
          __compactRuntime.typeError('checkRoot',
                                     'argument 1',
                                     'hourmark.compact line 77 char 1',
                                     'struct MerkleTreeDigest<field: Field>',
                                     rt_0)
        }
        return _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_6.toValue(3n),
                                                                                                     alignment: _descriptor_6.alignment() } }] } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_6.toValue(2n),
                                                                                                     alignment: _descriptor_6.alignment() } }] } },
                                                                          { push: { storage: false,
                                                                                    value: __compactRuntime.StateValue.newCell({ value: _descriptor_2.toValue(rt_0),
                                                                                                                                 alignment: _descriptor_2.alignment() }).encode() } },
                                                                          'member',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      root(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`root: expected 0 arguments, received ${args_0.length}`);
        }
        const self_0 = state.asArray()[3];
        return ((result) => result             ? __compactRuntime.CompactTypeMerkleTreeDigest.fromValue(result)             : undefined)(self_0.asArray()[0].asBoundedMerkleTree().rehash().root()?.value);
      },
      firstFree(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`first_free: expected 0 arguments, received ${args_0.length}`);
        }
        const self_0 = state.asArray()[3];
        return __compactRuntime.CompactTypeField.fromValue(self_0.asArray()[1].asCell().value);
      },
      pathForLeaf(...args_0) {
        if (args_0.length !== 2) {
          throw new __compactRuntime.CompactError(`path_for_leaf: expected 2 arguments, received ${args_0.length}`);
        }
        const index_0 = args_0[0];
        const leaf_0 = args_0[1];
        if (!(typeof(index_0) === 'bigint' && index_0 >= 0 && index_0 <= __compactRuntime.MAX_FIELD)) {
          __compactRuntime.typeError('path_for_leaf',
                                     'argument 1',
                                     'hourmark.compact line 77 char 1',
                                     'Field',
                                     index_0)
        }
        if (!(leaf_0.buffer instanceof ArrayBuffer && leaf_0.BYTES_PER_ELEMENT === 1 && leaf_0.length === 32)) {
          __compactRuntime.typeError('path_for_leaf',
                                     'argument 2',
                                     'hourmark.compact line 77 char 1',
                                     'Bytes<32>',
                                     leaf_0)
        }
        const self_0 = state.asArray()[3];
        return ((result) => result             ? new __compactRuntime.CompactTypeMerkleTreePath(16, _descriptor_0).fromValue(result)             : undefined)(  self_0.asArray()[0].asBoundedMerkleTree().rehash().pathForLeaf(    index_0,    {      value: _descriptor_0.toValue(leaf_0),      alignment: _descriptor_0.alignment()    }  )?.value);
      },
      findPathForLeaf(...args_0) {
        if (args_0.length !== 1) {
          throw new __compactRuntime.CompactError(`find_path_for_leaf: expected 1 argument, received ${args_0.length}`);
        }
        const leaf_0 = args_0[0];
        if (!(leaf_0.buffer instanceof ArrayBuffer && leaf_0.BYTES_PER_ELEMENT === 1 && leaf_0.length === 32)) {
          __compactRuntime.typeError('find_path_for_leaf',
                                     'argument 1',
                                     'hourmark.compact line 77 char 1',
                                     'Bytes<32>',
                                     leaf_0)
        }
        const self_0 = state.asArray()[3];
        return ((result) => result             ? new __compactRuntime.CompactTypeMerkleTreePath(16, _descriptor_0).fromValue(result)             : undefined)(  self_0.asArray()[0].asBoundedMerkleTree().rehash().findPathForLeaf(    {      value: _descriptor_0.toValue(leaf_0),      alignment: _descriptor_0.alignment()    }  )?.value);
      },
      history(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`history: expected 0 arguments, received ${args_0.length}`);
        }
        const self_0 = state.asArray()[3];
        return self_0.asArray()[2].asMap().keys().map(  (elem) => __compactRuntime.CompactTypeMerkleTreeDigest.fromValue(elem.value))[Symbol.iterator]();
      }
    },
    meterDays: {
      isFull(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`isFull: expected 0 arguments, received ${args_0.length}`);
        }
        return _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_6.toValue(4n),
                                                                                                     alignment: _descriptor_6.alignment() } }] } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_6.toValue(1n),
                                                                                                     alignment: _descriptor_6.alignment() } }] } },
                                                                          { push: { storage: false,
                                                                                    value: __compactRuntime.StateValue.newCell({ value: _descriptor_19.toValue(65536n),
                                                                                                                                 alignment: _descriptor_19.alignment() }).encode() } },
                                                                          'lt',
                                                                          'neg',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      checkRoot(...args_0) {
        if (args_0.length !== 1) {
          throw new __compactRuntime.CompactError(`checkRoot: expected 1 argument, received ${args_0.length}`);
        }
        const rt_0 = args_0[0];
        if (!(typeof(rt_0) === 'object' && typeof(rt_0.field) === 'bigint' && rt_0.field >= 0 && rt_0.field <= __compactRuntime.MAX_FIELD)) {
          __compactRuntime.typeError('checkRoot',
                                     'argument 1',
                                     'hourmark.compact line 78 char 1',
                                     'struct MerkleTreeDigest<field: Field>',
                                     rt_0)
        }
        return _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_6.toValue(4n),
                                                                                                     alignment: _descriptor_6.alignment() } }] } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_6.toValue(2n),
                                                                                                     alignment: _descriptor_6.alignment() } }] } },
                                                                          { push: { storage: false,
                                                                                    value: __compactRuntime.StateValue.newCell({ value: _descriptor_2.toValue(rt_0),
                                                                                                                                 alignment: _descriptor_2.alignment() }).encode() } },
                                                                          'member',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      root(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`root: expected 0 arguments, received ${args_0.length}`);
        }
        const self_0 = state.asArray()[4];
        return ((result) => result             ? __compactRuntime.CompactTypeMerkleTreeDigest.fromValue(result)             : undefined)(self_0.asArray()[0].asBoundedMerkleTree().rehash().root()?.value);
      },
      firstFree(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`first_free: expected 0 arguments, received ${args_0.length}`);
        }
        const self_0 = state.asArray()[4];
        return __compactRuntime.CompactTypeField.fromValue(self_0.asArray()[1].asCell().value);
      },
      pathForLeaf(...args_0) {
        if (args_0.length !== 2) {
          throw new __compactRuntime.CompactError(`path_for_leaf: expected 2 arguments, received ${args_0.length}`);
        }
        const index_0 = args_0[0];
        const leaf_0 = args_0[1];
        if (!(typeof(index_0) === 'bigint' && index_0 >= 0 && index_0 <= __compactRuntime.MAX_FIELD)) {
          __compactRuntime.typeError('path_for_leaf',
                                     'argument 1',
                                     'hourmark.compact line 78 char 1',
                                     'Field',
                                     index_0)
        }
        if (!(leaf_0.buffer instanceof ArrayBuffer && leaf_0.BYTES_PER_ELEMENT === 1 && leaf_0.length === 32)) {
          __compactRuntime.typeError('path_for_leaf',
                                     'argument 2',
                                     'hourmark.compact line 78 char 1',
                                     'Bytes<32>',
                                     leaf_0)
        }
        const self_0 = state.asArray()[4];
        return ((result) => result             ? new __compactRuntime.CompactTypeMerkleTreePath(16, _descriptor_0).fromValue(result)             : undefined)(  self_0.asArray()[0].asBoundedMerkleTree().rehash().pathForLeaf(    index_0,    {      value: _descriptor_0.toValue(leaf_0),      alignment: _descriptor_0.alignment()    }  )?.value);
      },
      findPathForLeaf(...args_0) {
        if (args_0.length !== 1) {
          throw new __compactRuntime.CompactError(`find_path_for_leaf: expected 1 argument, received ${args_0.length}`);
        }
        const leaf_0 = args_0[0];
        if (!(leaf_0.buffer instanceof ArrayBuffer && leaf_0.BYTES_PER_ELEMENT === 1 && leaf_0.length === 32)) {
          __compactRuntime.typeError('find_path_for_leaf',
                                     'argument 1',
                                     'hourmark.compact line 78 char 1',
                                     'Bytes<32>',
                                     leaf_0)
        }
        const self_0 = state.asArray()[4];
        return ((result) => result             ? new __compactRuntime.CompactTypeMerkleTreePath(16, _descriptor_0).fromValue(result)             : undefined)(  self_0.asArray()[0].asBoundedMerkleTree().rehash().findPathForLeaf(    {      value: _descriptor_0.toValue(leaf_0),      alignment: _descriptor_0.alignment()    }  )?.value);
      },
      history(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`history: expected 0 arguments, received ${args_0.length}`);
        }
        const self_0 = state.asArray()[4];
        return self_0.asArray()[2].asMap().keys().map(  (elem) => __compactRuntime.CompactTypeMerkleTreeDigest.fromValue(elem.value))[Symbol.iterator]();
      }
    },
    spent: {
      isEmpty(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`isEmpty: expected 0 arguments, received ${args_0.length}`);
        }
        return _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_6.toValue(5n),
                                                                                                     alignment: _descriptor_6.alignment() } }] } },
                                                                          'size',
                                                                          { push: { storage: false,
                                                                                    value: __compactRuntime.StateValue.newCell({ value: _descriptor_19.toValue(0n),
                                                                                                                                 alignment: _descriptor_19.alignment() }).encode() } },
                                                                          'eq',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      size(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`size: expected 0 arguments, received ${args_0.length}`);
        }
        return _descriptor_19.fromValue(__compactRuntime.queryLedgerState(context,
                                                                          partialProofData,
                                                                          [
                                                                           { dup: { n: 0 } },
                                                                           { idx: { cached: false,
                                                                                    pushPath: false,
                                                                                    path: [
                                                                                           { tag: 'value',
                                                                                             value: { value: _descriptor_6.toValue(5n),
                                                                                                      alignment: _descriptor_6.alignment() } }] } },
                                                                           'size',
                                                                           { popeq: { cached: true,
                                                                                      result: undefined } }]).value);
      },
      member(...args_0) {
        if (args_0.length !== 1) {
          throw new __compactRuntime.CompactError(`member: expected 1 argument, received ${args_0.length}`);
        }
        const key_0 = args_0[0];
        if (!(key_0.buffer instanceof ArrayBuffer && key_0.BYTES_PER_ELEMENT === 1 && key_0.length === 32)) {
          __compactRuntime.typeError('member',
                                     'argument 1',
                                     'hourmark.compact line 81 char 1',
                                     'Bytes<32>',
                                     key_0)
        }
        return _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_6.toValue(5n),
                                                                                                     alignment: _descriptor_6.alignment() } }] } },
                                                                          { push: { storage: false,
                                                                                    value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(key_0),
                                                                                                                                 alignment: _descriptor_0.alignment() }).encode() } },
                                                                          'member',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      lookup(...args_0) {
        if (args_0.length !== 1) {
          throw new __compactRuntime.CompactError(`lookup: expected 1 argument, received ${args_0.length}`);
        }
        const key_0 = args_0[0];
        if (!(key_0.buffer instanceof ArrayBuffer && key_0.BYTES_PER_ELEMENT === 1 && key_0.length === 32)) {
          __compactRuntime.typeError('lookup',
                                     'argument 1',
                                     'hourmark.compact line 81 char 1',
                                     'Bytes<32>',
                                     key_0)
        }
        return _descriptor_0.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_6.toValue(5n),
                                                                                                     alignment: _descriptor_6.alignment() } }] } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_0.toValue(key_0),
                                                                                                     alignment: _descriptor_0.alignment() } }] } },
                                                                          { popeq: { cached: false,
                                                                                     result: undefined } }]).value);
      },
      [Symbol.iterator](...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`iter: expected 0 arguments, received ${args_0.length}`);
        }
        const self_0 = state.asArray()[5];
        return self_0.asMap().keys().map(  (key) => {    const value = self_0.asMap().get(key).asCell();    return [      _descriptor_0.fromValue(key.value),      _descriptor_0.fromValue(value.value)    ];  })[Symbol.iterator]();
      }
    },
    claims: {
      isEmpty(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`isEmpty: expected 0 arguments, received ${args_0.length}`);
        }
        return _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_6.toValue(6n),
                                                                                                     alignment: _descriptor_6.alignment() } }] } },
                                                                          'size',
                                                                          { push: { storage: false,
                                                                                    value: __compactRuntime.StateValue.newCell({ value: _descriptor_19.toValue(0n),
                                                                                                                                 alignment: _descriptor_19.alignment() }).encode() } },
                                                                          'eq',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      size(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`size: expected 0 arguments, received ${args_0.length}`);
        }
        return _descriptor_19.fromValue(__compactRuntime.queryLedgerState(context,
                                                                          partialProofData,
                                                                          [
                                                                           { dup: { n: 0 } },
                                                                           { idx: { cached: false,
                                                                                    pushPath: false,
                                                                                    path: [
                                                                                           { tag: 'value',
                                                                                             value: { value: _descriptor_6.toValue(6n),
                                                                                                      alignment: _descriptor_6.alignment() } }] } },
                                                                           'size',
                                                                           { popeq: { cached: true,
                                                                                      result: undefined } }]).value);
      },
      member(...args_0) {
        if (args_0.length !== 1) {
          throw new __compactRuntime.CompactError(`member: expected 1 argument, received ${args_0.length}`);
        }
        const key_0 = args_0[0];
        if (!(key_0.buffer instanceof ArrayBuffer && key_0.BYTES_PER_ELEMENT === 1 && key_0.length === 32)) {
          __compactRuntime.typeError('member',
                                     'argument 1',
                                     'hourmark.compact line 84 char 1',
                                     'Bytes<32>',
                                     key_0)
        }
        return _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_6.toValue(6n),
                                                                                                     alignment: _descriptor_6.alignment() } }] } },
                                                                          { push: { storage: false,
                                                                                    value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(key_0),
                                                                                                                                 alignment: _descriptor_0.alignment() }).encode() } },
                                                                          'member',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      lookup(...args_0) {
        if (args_0.length !== 1) {
          throw new __compactRuntime.CompactError(`lookup: expected 1 argument, received ${args_0.length}`);
        }
        const key_0 = args_0[0];
        if (!(key_0.buffer instanceof ArrayBuffer && key_0.BYTES_PER_ELEMENT === 1 && key_0.length === 32)) {
          __compactRuntime.typeError('lookup',
                                     'argument 1',
                                     'hourmark.compact line 84 char 1',
                                     'Bytes<32>',
                                     key_0)
        }
        return _descriptor_7.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_6.toValue(6n),
                                                                                                     alignment: _descriptor_6.alignment() } }] } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_0.toValue(key_0),
                                                                                                     alignment: _descriptor_0.alignment() } }] } },
                                                                          { popeq: { cached: false,
                                                                                     result: undefined } }]).value);
      },
      [Symbol.iterator](...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`iter: expected 0 arguments, received ${args_0.length}`);
        }
        const self_0 = state.asArray()[6];
        return self_0.asMap().keys().map(  (key) => {    const value = self_0.asMap().get(key).asCell();    return [      _descriptor_0.fromValue(key.value),      _descriptor_7.fromValue(value.value)    ];  })[Symbol.iterator]();
      }
    },
    get certificatesIssued() {
      return _descriptor_19.fromValue(__compactRuntime.queryLedgerState(context,
                                                                        partialProofData,
                                                                        [
                                                                         { dup: { n: 0 } },
                                                                         { idx: { cached: false,
                                                                                  pushPath: false,
                                                                                  path: [
                                                                                         { tag: 'value',
                                                                                           value: { value: _descriptor_6.toValue(7n),
                                                                                                    alignment: _descriptor_6.alignment() } }] } },
                                                                         { popeq: { cached: true,
                                                                                    result: undefined } }]).value);
    },
    get meterDaysAttested() {
      return _descriptor_19.fromValue(__compactRuntime.queryLedgerState(context,
                                                                        partialProofData,
                                                                        [
                                                                         { dup: { n: 0 } },
                                                                         { idx: { cached: false,
                                                                                  pushPath: false,
                                                                                  path: [
                                                                                         { tag: 'value',
                                                                                           value: { value: _descriptor_6.toValue(8n),
                                                                                                    alignment: _descriptor_6.alignment() } }] } },
                                                                         { popeq: { cached: true,
                                                                                    result: undefined } }]).value);
    },
    get claimsAccepted() {
      return _descriptor_19.fromValue(__compactRuntime.queryLedgerState(context,
                                                                        partialProofData,
                                                                        [
                                                                         { dup: { n: 0 } },
                                                                         { idx: { cached: false,
                                                                                  pushPath: false,
                                                                                  path: [
                                                                                         { tag: 'value',
                                                                                           value: { value: _descriptor_6.toValue(9n),
                                                                                                    alignment: _descriptor_6.alignment() } }] } },
                                                                         { popeq: { cached: true,
                                                                                    result: undefined } }]).value);
    }
  };
}
const _emptyContext = {
  callContext: { currentQueryContext: new __compactRuntime.QueryContext(new __compactRuntime.ContractState().data, __compactRuntime.dummyContractAddress()), currentGasCost: __compactRuntime.emptyRunningCost() }
};
const _dummyContract = new Contract({
  callerSecret: (...args) => undefined,
  meterDay: (...args) => undefined,
  meterDayPath: (...args) => undefined,
  certificateSlot: (...args) => undefined
});
export const pureCircuits = {
  publicKey: (...args_0) => {
    if (args_0.length !== 1) {
      throw new __compactRuntime.CompactError(`publicKey: expected 1 argument (as invoked from Typescript), received ${args_0.length}`);
    }
    const sk_0 = args_0[0];
    if (!(sk_0.buffer instanceof ArrayBuffer && sk_0.BYTES_PER_ELEMENT === 1 && sk_0.length === 32)) {
      __compactRuntime.typeError('publicKey',
                                 'argument 1',
                                 'hourmark.compact line 103 char 1',
                                 'Bytes<32>',
                                 sk_0)
    }
    return _dummyContract._publicKey_0(sk_0);
  },
  certificateLeaf: (...args_0) => {
    if (args_0.length !== 1) {
      throw new __compactRuntime.CompactError(`certificateLeaf: expected 1 argument (as invoked from Typescript), received ${args_0.length}`);
    }
    const gc_0 = args_0[0];
    if (!(typeof(gc_0) === 'object' && gc_0.issuer.buffer instanceof ArrayBuffer && gc_0.issuer.BYTES_PER_ELEMENT === 1 && gc_0.issuer.length === 32 && gc_0.productionDevice.buffer instanceof ArrayBuffer && gc_0.productionDevice.BYTES_PER_ELEMENT === 1 && gc_0.productionDevice.length === 32 && typeof(gc_0.energySource) === 'number' && gc_0.energySource >= 0 && gc_0.energySource <= 9 && typeof(gc_0.productionHour) === 'bigint' && gc_0.productionHour >= 0n && gc_0.productionHour <= 4294967295n && typeof(gc_0.bundleQuantityWh) === 'bigint' && gc_0.bundleQuantityWh >= 0n && gc_0.bundleQuantityWh <= 4294967295n && gc_0.accountHolder.buffer instanceof ArrayBuffer && gc_0.accountHolder.BYTES_PER_ELEMENT === 1 && gc_0.accountHolder.length === 32 && gc_0.bundleSecret.buffer instanceof ArrayBuffer && gc_0.bundleSecret.BYTES_PER_ELEMENT === 1 && gc_0.bundleSecret.length === 32)) {
      __compactRuntime.typeError('certificateLeaf',
                                 'argument 1',
                                 'hourmark.compact line 107 char 1',
                                 'struct GranularCertificate<issuer: Bytes<32>, productionDevice: Bytes<32>, energySource: Enum<EnergySource, solar, wind, hydro, geothermal, biomass, nuclear, gas, coal, oil, other>, productionHour: Uint<0..4294967296>, bundleQuantityWh: Uint<0..4294967296>, accountHolder: Bytes<32>, bundleSecret: Bytes<32>>',
                                 gc_0)
    }
    return _dummyContract._certificateLeaf_0(gc_0);
  },
  certificateNullifier: (...args_0) => {
    if (args_0.length !== 1) {
      throw new __compactRuntime.CompactError(`certificateNullifier: expected 1 argument (as invoked from Typescript), received ${args_0.length}`);
    }
    const gc_0 = args_0[0];
    if (!(typeof(gc_0) === 'object' && gc_0.issuer.buffer instanceof ArrayBuffer && gc_0.issuer.BYTES_PER_ELEMENT === 1 && gc_0.issuer.length === 32 && gc_0.productionDevice.buffer instanceof ArrayBuffer && gc_0.productionDevice.BYTES_PER_ELEMENT === 1 && gc_0.productionDevice.length === 32 && typeof(gc_0.energySource) === 'number' && gc_0.energySource >= 0 && gc_0.energySource <= 9 && typeof(gc_0.productionHour) === 'bigint' && gc_0.productionHour >= 0n && gc_0.productionHour <= 4294967295n && typeof(gc_0.bundleQuantityWh) === 'bigint' && gc_0.bundleQuantityWh >= 0n && gc_0.bundleQuantityWh <= 4294967295n && gc_0.accountHolder.buffer instanceof ArrayBuffer && gc_0.accountHolder.BYTES_PER_ELEMENT === 1 && gc_0.accountHolder.length === 32 && gc_0.bundleSecret.buffer instanceof ArrayBuffer && gc_0.bundleSecret.BYTES_PER_ELEMENT === 1 && gc_0.bundleSecret.length === 32)) {
      __compactRuntime.typeError('certificateNullifier',
                                 'argument 1',
                                 'hourmark.compact line 113 char 1',
                                 'struct GranularCertificate<issuer: Bytes<32>, productionDevice: Bytes<32>, energySource: Enum<EnergySource, solar, wind, hydro, geothermal, biomass, nuclear, gas, coal, oil, other>, productionHour: Uint<0..4294967296>, bundleQuantityWh: Uint<0..4294967296>, accountHolder: Bytes<32>, bundleSecret: Bytes<32>>',
                                 gc_0)
    }
    return _dummyContract._certificateNullifier_0(gc_0);
  },
  paddingNullifier: (...args_0) => {
    if (args_0.length !== 1) {
      throw new __compactRuntime.CompactError(`paddingNullifier: expected 1 argument (as invoked from Typescript), received ${args_0.length}`);
    }
    const gc_0 = args_0[0];
    if (!(typeof(gc_0) === 'object' && gc_0.issuer.buffer instanceof ArrayBuffer && gc_0.issuer.BYTES_PER_ELEMENT === 1 && gc_0.issuer.length === 32 && gc_0.productionDevice.buffer instanceof ArrayBuffer && gc_0.productionDevice.BYTES_PER_ELEMENT === 1 && gc_0.productionDevice.length === 32 && typeof(gc_0.energySource) === 'number' && gc_0.energySource >= 0 && gc_0.energySource <= 9 && typeof(gc_0.productionHour) === 'bigint' && gc_0.productionHour >= 0n && gc_0.productionHour <= 4294967295n && typeof(gc_0.bundleQuantityWh) === 'bigint' && gc_0.bundleQuantityWh >= 0n && gc_0.bundleQuantityWh <= 4294967295n && gc_0.accountHolder.buffer instanceof ArrayBuffer && gc_0.accountHolder.BYTES_PER_ELEMENT === 1 && gc_0.accountHolder.length === 32 && gc_0.bundleSecret.buffer instanceof ArrayBuffer && gc_0.bundleSecret.BYTES_PER_ELEMENT === 1 && gc_0.bundleSecret.length === 32)) {
      __compactRuntime.typeError('paddingNullifier',
                                 'argument 1',
                                 'hourmark.compact line 121 char 1',
                                 'struct GranularCertificate<issuer: Bytes<32>, productionDevice: Bytes<32>, energySource: Enum<EnergySource, solar, wind, hydro, geothermal, biomass, nuclear, gas, coal, oil, other>, productionHour: Uint<0..4294967296>, bundleQuantityWh: Uint<0..4294967296>, accountHolder: Bytes<32>, bundleSecret: Bytes<32>>',
                                 gc_0)
    }
    return _dummyContract._paddingNullifier_0(gc_0);
  },
  emptySlotLeaf: (...args_0) => {
    if (args_0.length !== 0) {
      throw new __compactRuntime.CompactError(`emptySlotLeaf: expected 0 arguments (as invoked from Typescript), received ${args_0.length}`);
    }
    return _dummyContract._emptySlotLeaf_0();
  },
  merkleRoot: (...args_0) => {
    if (args_0.length !== 1) {
      throw new __compactRuntime.CompactError(`merkleRoot: expected 1 argument (as invoked from Typescript), received ${args_0.length}`);
    }
    const path_0 = args_0[0];
    if (!(typeof(path_0) === 'object' && path_0.leaf.buffer instanceof ArrayBuffer && path_0.leaf.BYTES_PER_ELEMENT === 1 && path_0.leaf.length === 32 && Array.isArray(path_0.path) && path_0.path.length === 16 && path_0.path.every((t) => typeof(t) === 'object' && typeof(t.sibling) === 'object' && typeof(t.sibling.field) === 'bigint' && t.sibling.field >= 0 && t.sibling.field <= __compactRuntime.MAX_FIELD && typeof(t.goes_left) === 'boolean'))) {
      __compactRuntime.typeError('merkleRoot',
                                 'argument 1',
                                 'hourmark.compact line 135 char 1',
                                 'struct MerkleTreePath<leaf: Bytes<32>, path: Vector<16, struct MerkleTreePathEntry<sibling: struct MerkleTreeDigest<field: Field>, goes_left: Boolean>>>',
                                 path_0)
    }
    return _dummyContract._merkleRoot_0(path_0);
  },
  isRenewable: (...args_0) => {
    if (args_0.length !== 1) {
      throw new __compactRuntime.CompactError(`isRenewable: expected 1 argument (as invoked from Typescript), received ${args_0.length}`);
    }
    const source_0 = args_0[0];
    if (!(typeof(source_0) === 'number' && source_0 >= 0 && source_0 <= 9)) {
      __compactRuntime.typeError('isRenewable',
                                 'argument 1',
                                 'hourmark.compact line 140 char 1',
                                 'Enum<EnergySource, solar, wind, hydro, geothermal, biomass, nuclear, gas, coal, oil, other>',
                                 source_0)
    }
    return _dummyContract._isRenewable_0(source_0);
  },
  meterDayLeaf: (...args_0) => {
    if (args_0.length !== 1) {
      throw new __compactRuntime.CompactError(`meterDayLeaf: expected 1 argument (as invoked from Typescript), received ${args_0.length}`);
    }
    const md_0 = args_0[0];
    if (!(typeof(md_0) === 'object' && md_0.meteringPoint.buffer instanceof ArrayBuffer && md_0.meteringPoint.BYTES_PER_ELEMENT === 1 && md_0.meteringPoint.length === 32 && md_0.accountHolder.buffer instanceof ArrayBuffer && md_0.accountHolder.BYTES_PER_ELEMENT === 1 && md_0.accountHolder.length === 32 && typeof(md_0.startHour) === 'bigint' && md_0.startHour >= 0n && md_0.startHour <= 4294967295n && Array.isArray(md_0.loadWh) && md_0.loadWh.length === 24 && md_0.loadWh.every((t) => typeof(t) === 'bigint' && t >= 0n && t <= 4294967295n) && md_0.salt.buffer instanceof ArrayBuffer && md_0.salt.BYTES_PER_ELEMENT === 1 && md_0.salt.length === 32)) {
      __compactRuntime.typeError('meterDayLeaf',
                                 'argument 1',
                                 'hourmark.compact line 146 char 1',
                                 'struct MeterDay<meteringPoint: Bytes<32>, accountHolder: Bytes<32>, startHour: Uint<0..4294967296>, loadWh: Vector<24, Uint<0..4294967296>>, salt: Bytes<32>>',
                                 md_0)
    }
    return _dummyContract._meterDayLeaf_0(md_0);
  },
  claimId: (...args_0) => {
    if (args_0.length !== 1) {
      throw new __compactRuntime.CompactError(`claimId: expected 1 argument (as invoked from Typescript), received ${args_0.length}`);
    }
    const md_0 = args_0[0];
    if (!(typeof(md_0) === 'object' && md_0.meteringPoint.buffer instanceof ArrayBuffer && md_0.meteringPoint.BYTES_PER_ELEMENT === 1 && md_0.meteringPoint.length === 32 && md_0.accountHolder.buffer instanceof ArrayBuffer && md_0.accountHolder.BYTES_PER_ELEMENT === 1 && md_0.accountHolder.length === 32 && typeof(md_0.startHour) === 'bigint' && md_0.startHour >= 0n && md_0.startHour <= 4294967295n && Array.isArray(md_0.loadWh) && md_0.loadWh.length === 24 && md_0.loadWh.every((t) => typeof(t) === 'bigint' && t >= 0n && t <= 4294967295n) && md_0.salt.buffer instanceof ArrayBuffer && md_0.salt.BYTES_PER_ELEMENT === 1 && md_0.salt.length === 32)) {
      __compactRuntime.typeError('claimId',
                                 'argument 1',
                                 'hourmark.compact line 152 char 1',
                                 'struct MeterDay<meteringPoint: Bytes<32>, accountHolder: Bytes<32>, startHour: Uint<0..4294967296>, loadWh: Vector<24, Uint<0..4294967296>>, salt: Bytes<32>>',
                                 md_0)
    }
    return _dummyContract._claimId_0(md_0);
  }
};
export const expectedVk = {
  'addAttestor': 'a0d598b1b5cdaf93a9aee6a64e96a2f88a97a2105a09dd9182f1febfbe6332c0',
  'addIssuer': '0143c49c1ad85244eff68fcdcbcc99a6578d9978555a1d485d4e7cb6fb0811fc',
  'attestMeterDay': 'd3223bec66af881e892b005dcb89dc7ee638927ad300018da6b70977134124f3',
  'claimDay': 'cddd0ac8bb75c77a03e8a149e9336c64ef00e261375dfda185869f8b5338146e',
  'issueCertificate': 'c4d9b871b12a080fc842f8e46dc8133879f2a638e9c6cda42ed75d308f1bb778',
  'issueCertificateBatch': '7ece3ac0700fb173c7a43f51175b8e06de1e9ba16de35310df2aa5e59ab78f71',
  'removeAttestor': 'b87897a603dfe160b36a454b36d5efa6d3a6dc8d59a5b85adb15d12db87a5566',
  'removeIssuer': 'f03335b59c9e60178014e15752a2d209228f05d82eb9105b9be8772d28fc1ea5',
};

export const circuitSignatures = {
  'publicKey': {pure: true, provable: false, argumentTypes: [{tag: 'Bytes', length: 32}], resultType: {tag: 'Bytes', length: 32}},
  'certificateLeaf': {pure: true, provable: false, argumentTypes: [{tag: 'Struct', name: 'GranularCertificate', elements: [{name: 'issuer', type: {tag: 'Bytes', length: 32}}, {name: 'productionDevice', type: {tag: 'Bytes', length: 32}}, {name: 'energySource', type: {tag: 'Enum', name: 'EnergySource', elements: ['solar', 'wind', 'hydro', 'geothermal', 'biomass', 'nuclear', 'gas', 'coal', 'oil', 'other']}}, {name: 'productionHour', type: {tag: 'Uint', maxval: '4294967295'}}, {name: 'bundleQuantityWh', type: {tag: 'Uint', maxval: '4294967295'}}, {name: 'accountHolder', type: {tag: 'Bytes', length: 32}}, {name: 'bundleSecret', type: {tag: 'Bytes', length: 32}}]}], resultType: {tag: 'Bytes', length: 32}},
  'certificateNullifier': {pure: true, provable: false, argumentTypes: [{tag: 'Struct', name: 'GranularCertificate', elements: [{name: 'issuer', type: {tag: 'Bytes', length: 32}}, {name: 'productionDevice', type: {tag: 'Bytes', length: 32}}, {name: 'energySource', type: {tag: 'Enum', name: 'EnergySource', elements: ['solar', 'wind', 'hydro', 'geothermal', 'biomass', 'nuclear', 'gas', 'coal', 'oil', 'other']}}, {name: 'productionHour', type: {tag: 'Uint', maxval: '4294967295'}}, {name: 'bundleQuantityWh', type: {tag: 'Uint', maxval: '4294967295'}}, {name: 'accountHolder', type: {tag: 'Bytes', length: 32}}, {name: 'bundleSecret', type: {tag: 'Bytes', length: 32}}]}], resultType: {tag: 'Bytes', length: 32}},
  'paddingNullifier': {pure: true, provable: false, argumentTypes: [{tag: 'Struct', name: 'GranularCertificate', elements: [{name: 'issuer', type: {tag: 'Bytes', length: 32}}, {name: 'productionDevice', type: {tag: 'Bytes', length: 32}}, {name: 'energySource', type: {tag: 'Enum', name: 'EnergySource', elements: ['solar', 'wind', 'hydro', 'geothermal', 'biomass', 'nuclear', 'gas', 'coal', 'oil', 'other']}}, {name: 'productionHour', type: {tag: 'Uint', maxval: '4294967295'}}, {name: 'bundleQuantityWh', type: {tag: 'Uint', maxval: '4294967295'}}, {name: 'accountHolder', type: {tag: 'Bytes', length: 32}}, {name: 'bundleSecret', type: {tag: 'Bytes', length: 32}}]}], resultType: {tag: 'Bytes', length: 32}},
  'emptySlotLeaf': {pure: true, provable: false, argumentTypes: [], resultType: {tag: 'Bytes', length: 32}},
  'merkleRoot': {pure: true, provable: false, argumentTypes: [{tag: 'Struct', name: 'MerkleTreePath', elements: [{name: 'leaf', type: {tag: 'Bytes', length: 32}}, {name: 'path', type: {tag: 'Vector', length: 16, type: {tag: 'Struct', name: 'MerkleTreePathEntry', elements: [{name: 'sibling', type: {tag: 'Struct', name: 'MerkleTreeDigest', elements: [{name: 'field', type: {tag: 'Field'}}]}}, {name: 'goes_left', type: {tag: 'Boolean'}}]}}}]}], resultType: {tag: 'Struct', name: 'MerkleTreeDigest', elements: [{name: 'field', type: {tag: 'Field'}}]}},
  'isRenewable': {pure: true, provable: false, argumentTypes: [{tag: 'Enum', name: 'EnergySource', elements: ['solar', 'wind', 'hydro', 'geothermal', 'biomass', 'nuclear', 'gas', 'coal', 'oil', 'other']}], resultType: {tag: 'Boolean'}},
  'meterDayLeaf': {pure: true, provable: false, argumentTypes: [{tag: 'Struct', name: 'MeterDay', elements: [{name: 'meteringPoint', type: {tag: 'Bytes', length: 32}}, {name: 'accountHolder', type: {tag: 'Bytes', length: 32}}, {name: 'startHour', type: {tag: 'Uint', maxval: '4294967295'}}, {name: 'loadWh', type: {tag: 'Vector', length: 24, type: {tag: 'Uint', maxval: '4294967295'}}}, {name: 'salt', type: {tag: 'Bytes', length: 32}}]}], resultType: {tag: 'Bytes', length: 32}},
  'claimId': {pure: true, provable: false, argumentTypes: [{tag: 'Struct', name: 'MeterDay', elements: [{name: 'meteringPoint', type: {tag: 'Bytes', length: 32}}, {name: 'accountHolder', type: {tag: 'Bytes', length: 32}}, {name: 'startHour', type: {tag: 'Uint', maxval: '4294967295'}}, {name: 'loadWh', type: {tag: 'Vector', length: 24, type: {tag: 'Uint', maxval: '4294967295'}}}, {name: 'salt', type: {tag: 'Bytes', length: 32}}]}], resultType: {tag: 'Bytes', length: 32}},
  'addIssuer': {pure: false, provable: true, argumentTypes: [{tag: 'Bytes', length: 32}], resultType: {tag: 'Tuple', types: []}},
  'removeIssuer': {pure: false, provable: true, argumentTypes: [{tag: 'Bytes', length: 32}], resultType: {tag: 'Tuple', types: []}},
  'addAttestor': {pure: false, provable: true, argumentTypes: [{tag: 'Bytes', length: 32}], resultType: {tag: 'Tuple', types: []}},
  'removeAttestor': {pure: false, provable: true, argumentTypes: [{tag: 'Bytes', length: 32}], resultType: {tag: 'Tuple', types: []}},
  'issueCertificate': {pure: false, provable: true, argumentTypes: [{tag: 'Struct', name: 'GranularCertificate', elements: [{name: 'issuer', type: {tag: 'Bytes', length: 32}}, {name: 'productionDevice', type: {tag: 'Bytes', length: 32}}, {name: 'energySource', type: {tag: 'Enum', name: 'EnergySource', elements: ['solar', 'wind', 'hydro', 'geothermal', 'biomass', 'nuclear', 'gas', 'coal', 'oil', 'other']}}, {name: 'productionHour', type: {tag: 'Uint', maxval: '4294967295'}}, {name: 'bundleQuantityWh', type: {tag: 'Uint', maxval: '4294967295'}}, {name: 'accountHolder', type: {tag: 'Bytes', length: 32}}, {name: 'bundleSecret', type: {tag: 'Bytes', length: 32}}]}], resultType: {tag: 'Tuple', types: []}},
  'issueCertificateBatch': {pure: false, provable: true, argumentTypes: [{tag: 'Vector', length: 12, type: {tag: 'Struct', name: 'GranularCertificate', elements: [{name: 'issuer', type: {tag: 'Bytes', length: 32}}, {name: 'productionDevice', type: {tag: 'Bytes', length: 32}}, {name: 'energySource', type: {tag: 'Enum', name: 'EnergySource', elements: ['solar', 'wind', 'hydro', 'geothermal', 'biomass', 'nuclear', 'gas', 'coal', 'oil', 'other']}}, {name: 'productionHour', type: {tag: 'Uint', maxval: '4294967295'}}, {name: 'bundleQuantityWh', type: {tag: 'Uint', maxval: '4294967295'}}, {name: 'accountHolder', type: {tag: 'Bytes', length: 32}}, {name: 'bundleSecret', type: {tag: 'Bytes', length: 32}}]}}, {tag: 'Uint', maxval: '255'}], resultType: {tag: 'Tuple', types: []}},
  'attestMeterDay': {pure: false, provable: true, argumentTypes: [{tag: 'Struct', name: 'MeterDay', elements: [{name: 'meteringPoint', type: {tag: 'Bytes', length: 32}}, {name: 'accountHolder', type: {tag: 'Bytes', length: 32}}, {name: 'startHour', type: {tag: 'Uint', maxval: '4294967295'}}, {name: 'loadWh', type: {tag: 'Vector', length: 24, type: {tag: 'Uint', maxval: '4294967295'}}}, {name: 'salt', type: {tag: 'Bytes', length: 32}}]}], resultType: {tag: 'Tuple', types: []}},
  'claimDay': {pure: false, provable: true, argumentTypes: [{tag: 'Uint', maxval: '4294967295'}, {tag: 'Uint', maxval: '65535'}, {tag: 'Uint', maxval: '255'}], resultType: {tag: 'Tuple', types: []}},
};

export const declaredInterfaces = {};

//# sourceMappingURL=index.js.map
