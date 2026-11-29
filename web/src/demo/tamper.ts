// SPDX-License-Identifier: Apache-2.0
import type { AuditPackage } from '@hourmark/sdk';

/** An altered copy of an audit package: one hour's reading halved. */
export const tamperedAudit = (pkg: AuditPackage, hour = 2): AuditPackage => {
  const original = pkg.meterDay.loadWh[hour] ?? 0n;
  if (original < 2n) throw new Error(`hour ${hour} has no reading to alter`);
  return {
    ...pkg,
    meterDay: { ...pkg.meterDay, loadWh: pkg.meterDay.loadWh.map((wh, h) => (h === hour ? wh / 2n : wh)) },
  };
};
