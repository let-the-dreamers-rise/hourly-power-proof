// SPDX-License-Identifier: Apache-2.0
//
// Where a landing page would show customer logos, this one shows what it can
// prove: the transactions Midnight Preview accepted, drifting past like a
// horizon. There are no customers yet, and the page does not pretend otherwise.

import { useRef, useState } from 'react';
import { NETWORK_TITLE, PUBLIC_RUN } from '../data/evidence';
import { shortHex } from '../lib/format';
import { proofItems, type ProofItem } from '../lib/proofs';
import { useInView } from '../motion/hooks';

const ITEMS = PUBLIC_RUN ? proofItems(PUBLIC_RUN) : [];

const Track = ({ items, hidden = false }: { readonly items: readonly ProofItem[]; readonly hidden?: boolean }) => (
  <ul className="marquee-track" aria-hidden={hidden || undefined}>
    {items.map((item) => (
      <li key={item.hash} className="marquee-item">
        <span className="marquee-step">{item.step}</span>
        <span className="mono">block {item.block}</span>
        <span className="mono muted">{shortHex(item.hash, 12)}</span>
      </li>
    ))}
  </ul>
);

export const ProofMarquee = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const [paused, setPaused] = useState(false);
  if (!PUBLIC_RUN || ITEMS.length === 0) return null;
  const network = NETWORK_TITLE[PUBLIC_RUN.network] ?? PUBLIC_RUN.network;

  return (
    <section className="marquee-band night" aria-labelledby="marquee-title">
      <div className="container marquee-head">
        <h2 id="marquee-title" className="eyebrow">
          Proved and accepted on {network}
        </h2>
        <div className="marquee-tools">
          <a className="text-link small-text" href="#evidence">
            Every transaction, with full hashes
          </a>
          <button
            type="button"
            className="marquee-toggle small-text"
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? 'Play' : 'Pause'}
          </button>
        </div>
      </div>
      <div className="marquee" ref={ref} data-inview={inView} data-paused={paused}>
        <Track items={ITEMS} />
        <Track items={ITEMS} hidden />
      </div>
    </section>
  );
};
