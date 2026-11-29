// SPDX-License-Identifier: Apache-2.0
// Who it is for, and why Japan first. Every figure links to its source; the
// companies named are context, not partners or users.

import { MonthSplit } from '../components/MonthSplit';

type Fact = {
  readonly figure: string;
  readonly title: string;
  readonly body: string;
  readonly source: string;
  readonly href: string;
};

const FACTS: readonly Fact[] = [
  {
    figure: 'Monthly',
    title: 'Japan’s certificates stop at the month',
    body: 'The Non-Fossil Certificate scheme records nothing finer than a month. SEforALL’s Japan case study finds hourly matching already done in Japan, with no public system to prove it.',
    source: 'SEforALL event page, From Hourly Matching to Hourly Proof: Japan',
    href: 'https://www.seforall.org/events/from-hourly-matching-to-hourly-proof-japan',
  },
  {
    figure: 'EnergyTag GCs',
    title: 'Hourly certificates are already issued in Japan',
    body: 'In an April 2026 pilot, JERA Cross issued hourly Granular Certificates under EnergyTag’s standard for Google’s data centres in Japan. Hourmark reads EnergyTag-style certificate bundles.',
    source: 'Business Journal, 11 Jul 2026',
    href: 'https://biz-journal.jp/2026/07/post_395273.html',
  },
  {
    figure: 'Mar 2028',
    title: 'Scope 2 figures are heading for assurance',
    body: 'Under the FSA roadmap, SSBJ disclosure is mandatory for the largest Prime Market companies (¥3 trillion or more) from the year ending March 2027, with third-party assurance of Scope 1 and 2 emissions from the year ending March 2028.',
    source: 'Linklaters, quick guide to SSBJ standards (updated 27 Apr 2026)',
    href: 'https://sustainablefutures.linklaters.com/post/102l78a/esg-quick-guide-japan-sustainability-disclosure-standards',
  },
  {
    figure: '34',
    title: 'Suppliers already answer to their customers',
    body: 'In 2023, 34 manufacturing partners in Japan had committed to 100% renewable energy for their Apple production. As of September 2026, 18 of the 188 signatories of the 24/7 Carbon-Free Energy Compact were Japanese.',
    source: 'Apple Newsroom, 5 Apr 2023; SEforALL',
    href: 'https://www.apple.com/newsroom/2023/04/apple-and-global-suppliers-expand-renewable-energy-to-13-point-7-gigawatts/',
  },
];

const ROUTE = [
  {
    who: 'Pays',
    what: 'The supplier factory, per site, for proving and audit. Its customer’s programme checks the figure on the ledger at no cost.',
  },
  {
    who: 'Route in',
    what: 'Hourly-matching platforms and registries that already compute or issue hourly data add Hourmark as the proof layer. The matching stays where it is; the claim becomes checkable by anyone; the load curve stays with the factory and its auditor.',
  },
  {
    who: 'Running cost',
    what: 'Midnight fees are paid in DUST, which a NIGHT holding generates. A site’s daily claims run on a holding, not on a per-transaction budget.',
  },
] as const;

export const JapanFirst = () => (
  <section className="section" id="who" aria-labelledby="who-title">
    <div className="container">
      <div className="section-head">
        <p className="eyebrow">Who it is for</p>
        <h2 id="who-title" data-reveal="heading">Japan first: supplier factories proving their hours to their customers</h2>
        <p className="lead">
          A large manufacturer asks its suppliers for renewable-electricity figures. Hour by hour, that request becomes
          a request for each supplier&rsquo;s load curve, which is its production schedule and a lever in every price
          negotiation. Hourmark lets the supplier answer with a figure the customer can check, and keep the curve.
        </p>
      </div>
      <MonthSplit />
      <ul className="fact-grid">
        {FACTS.map((f) => (
          <li key={f.title} className="card fact-card" data-reveal="item">
            <p className="fact-figure mono">{f.figure}</p>
            <h3>{f.title}</h3>
            <p className="small-text">{f.body}</p>
            <p className="muted small-text">
              Source:{' '}
              <a href={f.href} target="_blank" rel="noreferrer">
                {f.source}
              </a>
            </p>
          </li>
        ))}
      </ul>
      <dl className="route-list">
        {ROUTE.map((r) => (
          <div key={r.who}>
            <dt>{r.who}</dt>
            <dd>{r.what}</dd>
          </div>
        ))}
      </dl>
      <p className="source-note muted">
        No company named here uses or endorses Hourmark. There are no users yet; the next step is one pilot with one
        supplier programme.
      </p>
    </div>
  </section>
);
