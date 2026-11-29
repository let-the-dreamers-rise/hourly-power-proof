// SPDX-License-Identifier: Apache-2.0
// Audit packages from a public run, published because the demo factory is
// synthetic (deployments/<network>-audit/<date>.json, as the CLI wrote them).
// A real factory gives these files to its auditor only. Only the public test
// networks are bundled: anything under these folders ships with the page.

import type { PublishedAudit } from '../live/liveAudit';

const texts = import.meta.glob<string>('../../../deployments/{preview,preprod}-audit/*.json', {
  eager: true,
  query: '?raw',
  import: 'default',
});
const urls = import.meta.glob<string>('../../../deployments/{preview,preprod}-audit/*.json', {
  eager: true,
  query: '?url',
  import: 'default',
});

const DATE_FILE = /\/([a-z]+)-audit\/(\d{4}-\d{2}-\d{2})\.json$/;

/** The published packages for one network, in date order. */
export const publishedAudits = (network: string): readonly PublishedAudit[] =>
  Object.entries(texts)
    .flatMap(([path, text]) => {
      const match = DATE_FILE.exec(path);
      return match && match[1] === network ? [{ date: match[2]!, text, url: urls[path] ?? '' }] : [];
    })
    .sort((a, b) => a.date.localeCompare(b.date));
