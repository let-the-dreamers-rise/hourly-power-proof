// SPDX-License-Identifier: Apache-2.0
import { fileURLToPath } from 'node:url';

/** Folder with the compiled contract, ZK IR and proving keys (for Node providers). */
export const zkConfigPath = fileURLToPath(new URL('./managed/hourmark', import.meta.url));
