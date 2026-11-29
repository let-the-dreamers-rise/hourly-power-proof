// SPDX-License-Identifier: Apache-2.0
import type { Route } from '../lib/route';
import { Wordmark } from './Brand';

const NAV = [
  { href: '#how', label: 'How it works' },
  { href: '#private', label: 'Privacy' },
  { href: '#integrate', label: 'Integrate' },
  { href: '#evidence', label: 'Evidence' },
] as const;

export const Header = ({ route }: { readonly route: Route }) => (
  <header className="site-header">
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
      <a className="button small" href="#/demo" aria-current={route === 'demo' ? 'page' : undefined}>
        Run the demo
      </a>
    </div>
  </header>
);
