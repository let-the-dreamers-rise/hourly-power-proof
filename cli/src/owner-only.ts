// SPDX-License-Identifier: Apache-2.0
//
// Files that hold secrets or private openings must be readable by their owner
// only. POSIX modes do that on Linux and macOS; Windows ignores them, so there
// the file's inherited ACL is replaced with one entry for the current user.

import { execFileSync } from 'node:child_process';
import { renameSync, writeFileSync } from 'node:fs';

export const restrictToOwner = (path: string, platform: NodeJS.Platform = process.platform): void => {
  if (platform !== 'win32') return;
  const user = process.env.USERNAME;
  if (!user) throw new Error(`cannot restrict ${path}: USERNAME is not set`);
  execFileSync('icacls', [path, '/inheritance:r', '/grant:r', `${user}:F`], { stdio: 'ignore', windowsHide: true });
};

/** Write atomically (temp file, then rename), owner-only from the first byte where the OS allows. */
export const writeOwnerOnly = (path: string, content: string, flag: 'w' | 'wx' = 'w'): void => {
  if (flag === 'wx') {
    writeFileSync(path, content, { mode: 0o600, flag: 'wx' });
  } else {
    const tmp = `${path}.tmp-${process.pid}`;
    writeFileSync(tmp, content, { mode: 0o600 });
    renameSync(tmp, path);
  }
  restrictToOwner(path);
};
