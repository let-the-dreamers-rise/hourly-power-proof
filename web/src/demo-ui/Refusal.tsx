// SPDX-License-Identifier: Apache-2.0
// The contract said no. Shown in the refusal colour, with the contract's own words.

export const Refusal = ({ message }: { readonly message: string }) => (
  <div className="refusal" role="alert">
    <svg className="refusal-icon" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M7 7l10 10" />
    </svg>
    <div>
      <p className="refusal-title">Refused by the contract</p>
      <p className="refusal-message mono">{message}</p>
      <p className="refusal-note">
        The certificates were already spent by the accepted claim, and their nullifiers are on the public ledger. No
        proof can be built for this claim, so nothing reached the ledger: the claim count and the spent set are unchanged.
      </p>
    </div>
  </div>
);
