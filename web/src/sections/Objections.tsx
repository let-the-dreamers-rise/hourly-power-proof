// SPDX-License-Identifier: Apache-2.0

const ITEMS = [
  {
    q: 'Who issues the certificates?',
    a: 'A certificate registry, under a key the contract operator registers. EnergyTag’s Granular Certificate Scheme Standard already defines hourly certificates. Most certificates in use today are not issued per hour, so a registry has to issue hourly bundles for this to work. In the demo, issuance is simulated by a demo key.',
  },
  {
    q: 'How is the meter data trusted?',
    a: 'The same way it is today: the party that already reads the meter, such as the grid operator or a metering service, attests it under a registered key. Hourmark does not make a faulty meter correct. It stops the factory changing attested readings afterwards, or showing its auditor different ones.',
  },
  {
    q: 'Why does this need a blockchain?',
    a: 'Double counting has to be ruled out across every buyer and every registry, without any of them showing their holdings to the others. And a claim has to stay checkable for years without trusting whoever ran the software. Midnight gives both: public nullifiers that anyone can check, and private inputs proved in zero knowledge.',
  },
  {
    q: 'Why not just send the data to the auditor?',
    a: 'That convinces one auditor. It does not stop the same certificate being claimed by two companies, and it does not let a customer or a regulator check a supplier’s figure without seeing its load curve.',
  },
  {
    q: 'Japan’s certificates are monthly. Does this work there?',
    a: 'Japan’s Non-Fossil Certificates record nothing finer than a month, so hourly claims need hourly certificates alongside them. Those exist: JERA Cross issued EnergyTag Granular Certificates hour by hour in an April 2026 pilot for Google’s data centres in Japan. Hourmark takes certificates in that shape and 30-minute smart-meter readings, the Japanese standard interval, which the SDK sums into hours.',
  },
  {
    q: 'Is hourly matching required?',
    a: 'Not yet. Hourly matching is part of the GHG Protocol’s proposed revision of its Scope 2 guidance, which is still a proposal under consultation. Some large buyers already set 24/7 carbon-free energy goals of their own.',
  },
  {
    q: 'What are the limits today?',
    a: 'One certificate per hour per claim (the largest one is used). Up to 12 certificates per issuance call. 65,536 leaves per commitment tree, per contract deployment. Leaves use Midnight’s transient hash, which is cheaper in circuits but not guaranteed stable across compiler versions. No registry or utility is connected yet, and nobody uses this in production.',
  },
] as const;

export const Objections = () => (
  <section className="section" id="questions" aria-labelledby="questions-title">
    <div className="container narrow">
      <div className="section-head">
        <p className="eyebrow">Fair questions</p>
        <h2 id="questions-title" data-reveal="heading">What a sceptical buyer would ask</h2>
      </div>
      <div className="faq">
        {ITEMS.map((item) => (
          <details key={item.q} className="faq-item">
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);
