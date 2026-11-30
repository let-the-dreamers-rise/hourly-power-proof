# AKINDO submission: Midnight Buildathon, Wave 3

Draft for review. Nothing here has been submitted. Items marked TODO need a link or a decision
from the owner. Check each field's character limit on the form before pasting; the lengths below
are kept short on purpose.

Page: https://app.akindo.io/wave-hacks/jaMZjqPOBsLXvjdG (deadline Sun 30 Nov 2026, 20:30 IST)

## Name

Hourmark

## Tagline (51 characters)

Prove every hour was clean. Keep the curve private.

## Short description (170 characters)

A factory proves on Midnight that each hour of its power was matched by renewable certificates,
and that none was counted twice, without publishing its hourly load curve.

## About (Markdown)

```markdown
### The problem
A factory that buys a solar contract sized to its yearly use can report "100% renewable" while
its night shift runs on the grid mix. Buyers are moving to hourly matching: the GHG Protocol's
proposed Scope 2 revision includes it (still a proposal), and EnergyTag defines hourly
certificates. But hourly matching needs the factory's hourly load curve, which shows shifts,
output and downtime. Today's hourly-matching platforms ask companies to hand it over.

With real TEPCO Tokyo-area solar data, a solar PPA sized to a week's consumption covers a
two-shift plant **100% by volume, but only 40.59% hour by hour** (the plant is synthetic).

### What Hourmark does
Four parties, one Compact contract:
- A **certificate registry** issues hourly granular certificates as commitments.
- A **meter-data provider** commits the factory's 24 hourly readings, salted.
- The **factory** proves in zero knowledge that every certificate it counts was issued to it,
  for that exact hour, from a renewable source, and never used before, and that the published
  hourly-match figure is exactly what the attested readings give. 24 nullifiers are spent per
  claim, real or padding, so nobody learns which hours were covered.
- An **auditor** receives the openings for one claim and checks each against the ledger.

The ledger shows only: a pseudonymous key, the day, the hourly-match figure, the number of fully
matched hours, and nullifiers. Reusing a certificate anywhere, by any buyer or meter, is refused
by the contract: `certificate already claimed`.

### Try it
- No-wallet browser demo: play all four parties, then try six ways to cheat (inflate the
  figure, invent a certificate, move one to another hour, use another buyer's, count a gas-fired
  one, claim twice). The contract refuses each with its own message.
  https://hourmark-one.vercel.app/#/demo
- Every step proved and accepted on Midnight Preview, a public network; transaction hashes in
  the README, and the demo page reads the contract's ledger live from the Preview indexer.
- Audit the real Preview claim yourself: the page checks the factory's audit file against the
  live ledger in your browser, and shows an altered file failing.

### Why Japan first
Japan's Non-Fossil Certificates record nothing finer than a month, while hourly EnergyTag
certificates are already being issued there (JERA Cross, April 2026 pilot), and SSBJ brings
third-party assurance of Scope 1 and 2 emissions to the largest Prime Market companies from the
year ending March 2028. Hourmark lets a supplier factory prove its hourly figure to its customer
without handing over the load curve that reveals its production schedule. Sources are in the
README; a Japanese README is included.

### Built on Midnight
Compact 0.28 (compiler 0.36.1), ledger 9, Midnight.js 5, wallet SDK 2, proof server 9.
Historic Merkle trees, nullifier maps, padding slots, domain-separated commitments,
index-based Merkle paths, floor match proved without division.

### Honest status
Prototype. No production users. Grid data is real (TEPCO Power Grid); the factory and the
certificate issuance are demo data and labelled so everywhere.
```

## Updates this wave

Hourmark is new in Wave 3. Built this wave:

- Compact contract `hourmark.compact`: issuer and attestor registry, single and batch (12)
  certificate issuance, meter-day attestation, and the 24-hour `claimDay` circuit with
  nullifiers, padding slots and an exact floor match check.
- 171 tests across five packages (contract 43, SDK 27, demo 8, CLI 24, web 69), 95-100% statement
  coverage, including dishonest-prover attacks and property cases. CI on every push.
- `@hourmark/sdk`: EnergyTag-style GC bundle import/export, smart-meter CSV parsing (exact),
  claim planning, off-chain preflight with the circuit's checks, audit packages and verification.
- `hourmark` CLI over Midnight.js 5: wallet setup without printing seeds, deploy, register,
  issue, attest, claim, status, audit; Blockfrost tokens redacted from all output.
- Full scenario run on Midnight Preview, a public network on ledger 9: ten transactions proved
  and accepted (deploy, register issuer and attestor, issue 22 certificates, attest three
  meter-days, claim two days at 44.78% and 9.61%), and the double claim refused by the circuit.
  Contract `644c2efbab3ec19f1c7c9f958d8642394b5d013278c0e721fb9a0446fdcea331`; every hash is in
  the README and checked against the public Preview indexer. Rehearsed first on a local network.
- Public-network wallet sync that finishes: a no-op transaction history (testkit-js keeps every
  wallet transaction in memory), a 90-minute overall sync limit instead of a 90-second idle one,
  and progress every 30 seconds. First Preview sync about 14 minutes, heap under 250 MB.
- Web app: a scroll-driven story page where scrolling runs the day round a 24-hour ring and the
  week falls from 100% by volume to 40.59% hour by hour, a before-and-after slider, a pinned
  four-party walkthrough, a contract-size playground on real TEPCO data, and the no-wallet demo running the compiled
  circuits in the browser, with a split view of the factory's private device and the public
  ledger, six cheating attempts and an auditor view.
- A live ledger panel: the page reads the deployed contract's state from the network's indexer
  in the visitor's browser and decodes it with the contract's compiled ledger layout.
- Audit a real claim yourself: the synthetic factory's audit files for both Preview claims are
  published, and the page checks every opening against the live Preview ledger (54 checks for
  Monday, recomputing 44.78%); one button alters a reading and the same check fails. The CLI does
  the same with `hourmark --network preview audit <file>`, read-only, with no wallet, and takes
  the contract address from the repository's record, never from the file being audited.
- Found and fixed while checking the public run: testkit-js patches `BigInt.prototype.toJSON`,
  so audit files written by the CLI held numbers as strings and could not be read back. Audit
  files are now validated field by field as untrusted input (bounds, duplicates, unknown keys,
  size), and files in the old shape still load.
- Japan first: a sourced buyer case (monthly Non-Fossil Certificates, JERA Cross's hourly
  EnergyTag certificates, SSBJ Scope 1 and 2 assurance from the year ending March 2028) on the
  page and in the README, and a Japanese README.

## Future milestones

1. A hosted demo reading the Preview contract live, then Preprod and mainnet deployments
   (December 2026).
2. Several certificates per hour and partial consumption of a certificate (Q1 2027).
3. Pilot adapters with one certificate registry and one metering-data provider, starting with a
   Japanese manufacturer's supplier programme (Q1-Q2 2027).
4. Buyer-facing disclosure: prove a supplier's monthly hourly-match figure to a named customer
   without revealing daily records (Q2 2027).

## Tags

energy, ESG, renewable certificates, 24/7 carbon-free energy, manufacturing, supply chain,
zero knowledge, selective disclosure, Compact, Midnight

## Categories

Pick on the form, in this order of fit: Sustainability / ESG, Supply chain, Enterprise (the
exact names depend on the form's list).

## Built with

Midnight, Compact, Midnight.js, TypeScript, React, Vite, Vitest, Node.js, Docker, zod

## Links

| Field | Value |
|---|---|
| GitHub (public, topic `midnightntwrk`, Apache-2.0) | https://github.com/let-the-dreamers-rise/hourly-power-proof |
| Demo (hosted) | https://hourmark-one.vercel.app (story page and live Preview evidence); no-wallet demo at https://hourmark-one.vercel.app/#/demo |
| Demo video | TODO after the owner approves the YouTube upload |
| Slide deck | https://claude.ai/artifact/CSfQLCZkzdk6NhbrQzSEyG (private until the owner shares it from its Share menu; it can also be exported as PDF or .pptx) |
| Contract address and transactions | Midnight Preview `644c2efbab3ec19f1c7c9f958d8642394b5d013278c0e721fb9a0446fdcea331`; README, section "On-chain evidence" |

## Assets

- 512 px icon: `docs/submission/icon-512.png` (drawn by `scripts/make-icon.py` from the brand mark)
- Gallery screenshots (2880x1800, from the hosted site), in `docs/submission/gallery/`:
  1. `1-story-hero.png`: the demo week, 100.00% by volume against 40.59% hour by hour
  2. `2-same-week-two-answers.png`: the before/after split
  3. `3-demo-private-vs-public.png`: what the factory holds against what the ledger receives
  4. `4-six-cheats-refused.png`: six cheating attempts, each refused by the contract
  5. `5-auditor-catches-altered-reading.png`: the auditor's check failing on a halved reading
  6. `6-live-audit-midnight-preview.png`: the real claim audited against Midnight Preview
  7. `7-japan-first.png`: the sourced case for Japan first

## Video upload (owner only)

File: `video/out/Hourmark-demo-video.mp4` (1920x1080, 2:04, H.264, narrated, captions burned
in, -16 LUFS; `Hourmark-demo-video-voice-only.mp4` has no music). Every shot is a recording of
the hosted site. Upload as Unlisted or Public, then paste the link
in the Demo video row above.

- Title: Hourmark: prove every hour was clean, keep the load curve private (Midnight)
- Description:

  > Hourmark is a Midnight contract for hourly clean-power claims. A factory proves what share
  > of each hour was matched by renewable certificates, and that no certificate was counted
  > twice, without publishing its load curve. The video shows the story page, the no-wallet
  > demo (six cheating attempts refused), the auditor's tamper check, and the real claim
  > audited live against Midnight Preview. The factory and its data are synthetic; nobody
  > uses this in production yet.
  >
  > Site: https://hourmark-one.vercel.app
  > Code: https://github.com/let-the-dreamers-rise/hourly-power-proof
  > Built for the Midnight Buildathon, Wave 3.

## Before pressing Submit (owner only)

- [x] Repo public, topic `midnightntwrk` added, LICENSE is Apache-2.0 (GitHub detects Apache License 2.0)
- [x] Hosted demo opens without sign-in (checked: live Preview read, audit verifies, all six cheats refused)
- [x] Public-network transaction hashes in the README (Midnight Preview)
- [ ] Video and deck links open without sign-in
- [ ] Every number in this file matches the README and the app
