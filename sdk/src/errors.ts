// SPDX-License-Identifier: Apache-2.0
import type { ZodError } from 'zod';

/** Input that cannot become a valid claim. `field` names the offending input. */
export class HourmarkInputError extends Error {
  override readonly name = 'HourmarkInputError';
  constructor(
    message: string,
    readonly field?: string,
  ) {
    super(field ? `${field}: ${message}` : message);
  }
}

const MAX_DESCRIPTION = 300;
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f-\u009f]/g;

/**
 * One line per schema issue, each led by the path of the field at fault.
 * Issue text can echo key names from the input, so control characters are
 * removed and the whole description is capped.
 */
export const describeZod = (error: ZodError): string => {
  const text = error.issues
    .map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`)
    .join('; ')
    .replace(CONTROL, '?');
  return text.length > MAX_DESCRIPTION ? `${text.slice(0, MAX_DESCRIPTION)}...` : text;
};
