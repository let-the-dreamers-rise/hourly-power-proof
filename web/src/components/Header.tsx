// SPDX-License-Identifier: Apache-2.0
import { useRef } from 'react';
import type { Route } from '../lib/route';
import { MOTION_OK, gsap, useGSAP } from '../motion/gsap';
import { Wordmark } from './Brand';

const NAV = [
  { href: '#how', label: 'How it works' },
  { href: '#private', label: 'Privacy' },
  { href: '#evidence', label: 'Evidence' },
  { href: '#who', label: 'Japan first' },
  { href: '#integrate', label: 'Integrate' },
] as const;

/** A thin line of daylight under the header, scrubbed by how far down the page you are. */
const ScrollProgress = () => {
  const bar = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.fromTo(
        bar.current,
        { scaleX: 0 },
        { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: true } },
      );
    });
    return () => mm.revert();
  });
  return (
    <span className="scroll-progress" aria-hidden="true">
      <span ref={bar} />
    </span>
  );
};

export const Header = ({ route }: { readonly route: Route }) => (
  <header className="site-header night">
    <div className="container header-row">
      <Wordmark />
      <nav aria-label="Main">
        <ul className="nav-list">
          {NAV.map((item) => (
            <li key={item.href}>
              <a href={item.href}>{item.label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <a className="button small glow" href="#/demo" aria-current={route === 'demo' ? 'page' : undefined}>
        Run the demo
      </a>
    </div>
    {route === 'home' && <ScrollProgress />}
  </header>
);
