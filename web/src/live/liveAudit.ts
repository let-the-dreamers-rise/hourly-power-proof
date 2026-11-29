// SPDX-License-Identifier: Apache-2.0
//
// Audit a published claim against the ledger this page has just read from the
// network. A real factory hands its audit package to its auditor only; the
// demo factory is synthetic, so its packages are published with the run.

import type { Ledger } from '@hourmark/contract';
import { parseAuditPackage, verifyAuditPackage, type AuditPackage, type AuditReport } from '@hourmark/sdk';
import { tamperedAudit } from '../demo/tamper';

const HOURS = 24;

export type PublishedAudit = {
  /** The claimed day, YYYY-MM-DD. */
  readonly date: string;
  /** The package file, exactly as the CLI wrote it. */
  readonly text: string;
  /** Where the page serves the same file for download. */
  readonly url: string;
};

export type LiveAuditResult =
  | {
      readonly status: 'ok';
      readonly pkg: AuditPackage;
      readonly report: AuditReport;
      readonly tampered: boolean;
    }
  | { readonly status: 'error'; readonly message: string };

const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** Parse the package (untrusted input) and check every opening against the ledger. */
export const auditAgainstLedger = (
  ledger: Ledger,
  address: string,
  published: PublishedAudit,
  tampered = false,
): LiveAuditResult => {
  let pkg: AuditPackage;
  try {
    pkg = parseAuditPackage(published.text);
  } catch (error) {
    return { status: 'error', message: `The published audit package could not be read: ${messageOf(error)}` };
  }
  try {
    const checked = tampered ? tamperedAudit(pkg) : pkg;
    const report = verifyAuditPackage(ledger, checked, { contractAddress: address });
    return { status: 'ok', pkg: checked, report, tampered };
  } catch (error) {
    return { status: 'error', message: `The check could not run: ${messageOf(error)}` };
  }
};

/** The disclosed certificate quantity for each hour of the claimed day. */
export const certificateWhByHour = (pkg: AuditPackage): readonly bigint[] =>
  Array.from({ length: HOURS }, (_, hour) =>
    pkg.certificates
      .filter((c) => c.certificate.productionHour - pkg.meterDay.startHour === BigInt(hour))
      .reduce((sum, c) => sum + c.certificate.bundleQuantityWh, 0n),
  );
