# Hourmark

**Prove every hour of a factory's power was clean, without publishing its load curve.**

日本語の概要: [README.ja.md](README.ja.md)

Hourmark is a Midnight contract, SDK, CLI and browser app. A factory proves that each hour of a
day's electricity use was matched by renewable certificates issued for that same hour, and that
no certificate was ever counted twice, while its hourly consumption stays private. The ledger
shows one figure per day ("44.78% matched hour by hour, 7 of 24 hours in full") and one-time
nullifiers anyone can check.

Built for the Midnight Buildathon, Wave 3. Status: working prototype on Midnight's ledger 9.
There are no production users. Grid data is real; the factory is synthetic, and it is labelled
so everywhere it appears.

| | |
|---|---|
| Try it | Browser demo, no wallet: https://hourmark-one.vercel.app/#/demo (story and live evidence: https://hourmark-one.vercel.app). Locally: `pnpm install && pnpm --filter @hourmark/web dev`, then open http://localhost:5199/#/demo |
| Contract | [`contract/src/hourmark.compact`](contract/src/hourmark.compact), Compact 0.28, compiler 0.36.1 |
| On chain | [Evidence](#on-chain-evidence): every step proved and accepted on Midnight Preview, a public network, with transaction hashes |
| Audit it yourself | The audit files for both Preview claims are published; the web page and `hourmark audit` check them against the live ledger, no wallet needed ([how](#audit-a-real-claim-yourself)) |
| Tests | 171 tests across five packages, 95-100% statement coverage; see [Tests](#tests) |
| License | Apache-2.0 |

## The problem

A factory that buys a solar contract sized to its yearly consumption can call itself "100%
renewable", even if its night shift runs entirely on the grid mix. Buyers and standard setters
are moving to hourly matching: the GHG Protocol's proposed revision of its Scope 2 guidance
includes it (a proposal, still under consultation), and EnergyTag's Granular Certificate scheme
defines hourly certificates.

The demo week shows the gap with real grid data. A solar PPA whose output follows TEPCO Power
Grid's published Tokyo-area solar curve, sized so the week's certificates equal the week's
consumption, covers a two-shift plant:

| Matching method | Same week, same certificates |
|---|---|
| Volume (yearly-style) | 100.00% |
| Hour by hour | 40.59% |

Hourly matching needs hourly data, and a factory's hourly load curve is commercially sensitive:
it shows shifts, output, downtime and new lines. Today's hourly-matching platforms ask the
company to hand that curve over. Hourmark proves the figure instead.

## Who it is for: Japan first

The buyer is a supplier factory whose customer, a large manufacturer, asks for
renewable-electricity figures. Hour by hour, that request becomes a request for the supplier's
load curve: its production schedule, and a lever in every price negotiation. Hourmark lets the
supplier answer with a figure the customer can check on the ledger, and keep the curve.

Why Japan first, with sources:

| | Fact | Source |
|---|---|---|
| Certificates are monthly | Japan's Non-Fossil Certificate scheme records nothing finer than a month; SEforALL's Japan case study finds hourly matching already done in Japan, with no public system to prove it. 18 of the 188 signatories of the 24/7 Carbon-Free Energy Compact were Japanese in September 2026. | [SEforALL event page](https://www.seforall.org/events/from-hourly-matching-to-hourly-proof-japan) |
| Hourly certificates exist | In an April 2026 pilot, JERA Cross issued hourly Granular Certificates under EnergyTag's standard for Google's data centres in Japan; Granular Energy and Flexidao did the hourly matching. Hourmark reads EnergyTag-style bundles. | [Business Journal, 11 Jul 2026](https://biz-journal.jp/2026/07/post_395273.html) |
| Scope 2 goes to assurance | Under the FSA roadmap, SSBJ disclosure is mandatory for Prime Market companies with an average market capitalisation of 3 trillion yen or more from the year ending March 2027, with limited third-party assurance of Scope 1 and 2 emissions from the year ending March 2028; smaller tiers follow. | [Linklaters quick guide, updated 27 Apr 2026](https://sustainablefutures.linklaters.com/post/102l78a/esg-quick-guide-japan-sustainability-disclosure-standards) |
| Suppliers answer to customers | 34 manufacturing partners in Japan had committed to 100% renewable energy for their Apple production by April 2023. | [Apple Newsroom, 5 Apr 2023](https://www.apple.com/newsroom/2023/04/apple-and-global-suppliers-expand-renewable-energy-to-13-point-7-gigawatts/) |

How it would be sold and run:

- **Who pays:** the supplier factory, per site, for proving and audit. Its customer's programme
  checks the figure on the ledger at no cost.
- **Route in:** hourly-matching platforms and registries that already compute or issue hourly
  data add Hourmark as the proof layer. The matching stays where it is; the claim becomes
  checkable by anyone; the load curve stays with the factory and its auditor.
- **Japanese data as it comes:** the SDK takes 30-minute smart-meter readings (the Japanese
  interval) and sums them into hours exactly.
- **Running cost:** Midnight fees are paid in DUST, which a NIGHT holding generates, so a site's
  daily claims run on a holding rather than a per-transaction budget.

No company named above uses or endorses Hourmark. There are no users yet; the next step is one
pilot with one supplier programme.

## What stays private, what goes public

| Data | Who already knows it | On the public ledger |
|---|---|---|
| Hourly load, 24 readings a day | Factory, meter-data provider | Hidden: a salted commitment only |
| Which hours had certificates | Factory | Hidden: every claim spends 24 slots, real or padding |
| Certificate quantities, devices, holders | Factory, registry | Hidden: commitments, and a one-time nullifier when used |
| Supply point identity | Factory, meter-data provider | Hidden: hashed inside the commitment |
| Who made the claim | Factory | Public: a pseudonymous key such as `F-5EA9E0` |
| The day claimed | Everyone | Public: start hour of the 24-hour period |
| Hourly match and hours matched in full | Everyone | Public: the figure, checked by the circuit |
| That no certificate was used twice | Everyone | Public: nullifiers, across every buyer |

Claims made with the same key can be linked to each other. A factory that wants separate records
per site can hold certificates under separate keys.

## How it works

```mermaid
sequenceDiagram
  participant R as Certificate registry (issuer)
  participant M as Meter-data provider (attestor)
  participant F as Factory
  participant L as Midnight ledger
  participant A as Auditor
  R->>L: issueCertificateBatch: 1-12 GC commitments into the certificate tree
  R-->>F: openings and tree indexes (off chain)
  M->>L: attestMeterDay: commitment to 24 hourly readings, salted
  M-->>F: opening and tree index (off chain)
  F->>F: planClaim + preflightClaim (SDK, same checks as the circuit)
  F->>L: claimDay(startHour, matchBps, fullHours) with a zero-knowledge proof
  L-->>L: 24 nullifiers spent, ClaimRecord stored
  F-->>A: audit package (openings for this one claim)
  A->>L: verifyAuditPackage: every opening checked against the ledger
```

`claimDay` is the core circuit. From private inputs only, it checks that:

1. the caller holds the secret behind the meter-day's account key, and the meter-day covers the claimed period;
2. the meter-day commitment is in the attested tree (`path.leaf` bound to the commitment before `checkRoot`);
3. the meter-day has not been claimed before (its claim id is a nullifier);
4. for each of the 24 hours, the certificate slot is either padding or a certificate that is in the
   issued tree, held by the caller, produced in that exact hour, from a renewable source, and not
   spent before;
5. `matchBps` is exactly `floor(10000 * sum(min(load, cert)) / sum(load))`, proved without division,
   and `fullHours` is the count of fully matched hours.

Then it inserts 24 nullifiers (real and padding look the same) and stores the public record.

### Design choices

- **Nullifiers across all buyers.** A certificate's nullifier depends only on its secret, so a second
  claim anywhere in the contract, by any key or meter, is refused: `certificate already claimed`.
- **Padding slots.** Hours without a certificate spend a padding nullifier from a separate domain,
  so the ledger does not reveal which hours were covered, and padding can never burn a real certificate.
- **Index-based Merkle paths.** Issuers and attestors report each leaf's tree index; holders build
  paths with `pathForLeaf(index, leaf)` instead of scanning 2^16 slots.
- **Domain separation** for keys, leaves, nullifiers and claim ids (`hourmark:*:v1` tags).
- **Historic trees** keep earlier roots valid, so a proof built a few blocks ago still verifies.
- **Batch issuance** of up to 12 certificates per transaction (fixed-width vector plus a count).

## On-chain evidence

All records live in [`deployments/`](deployments/) and are written by `hourmark demo`. They hold
addresses, public keys and transaction hashes only.

The web app's Evidence section also reads the deployed contract's ledger live, in the visitor's
browser, straight from the network's indexer (Preview is token-free and allows cross-origin
reads), and decodes it with the contract's compiled ledger layout. Nothing in between can
change the figures it shows.

### Public network: Midnight Preview

Midnight Preview (ledger 9), run on 26 November 2026 at 22:45 UTC with proof server 9.0.2 on a
laptop. Contract `644c2efbab3ec19f1c7c9f958d8642394b5d013278c0e721fb9a0446fdcea331`, record in
[`deployments/preview.json`](deployments/preview.json). Ten transactions in 4 minutes 36 seconds
of chain time, after a first wallet sync of about 14 minutes. Every hash and block below was
checked against the public Preview indexer, `https://indexer.preview.midnight.network/api/v4/graphql`.

| Step | Block | Transaction hash | Proving and submission |
|---|---|---|---|
| Deploy contract | 286087 | `93493c42b1fc3225ad14189c69976f783efc3a2a1fd6df21b65569b7629858c1` | 19 s |
| Register issuer | 286091 | `518abc9e2e029ad55855d8e06e0ef58d8d29ddf2f5ca11b7fd13872cedce3662` | 23 s |
| Register attestor | 286095 | `fc14de02315c0aed15af6c0c418588b8fe4504229d77d487f3e49a4ec9f82721` | 24 s |
| Issue 11 certificates (Mon) | 286100 | `5cb00a3424ce64f624e6bf1002ef9f75fc6fada475dc06f112e163b201629627` | 30 s |
| Attest meter-day (Mon) | 286104 | `69ed79f5631ccb301c827b3055fc2aaec3fa90bd6f2f3da647f2ed157249a6d4` | 23 s |
| Claim Mon 16 Nov: 44.78%, 7/24 h | 286111 | `51648ce07c643bdabb9a186fc454e00f5a2c3593dd9a34201cde264480eb161d` | 41 s |
| Issue 11 certificates (Tue) | 286116 | `e332121f4bfc8117a6f08327fb34a06b3234f6cdc412d765131bbd2de6250025` | 30 s |
| Attest meter-day (Tue) | 286122 | `75ca531c34d35e55fd8ce01bf6f237f22bc7b87840c83b3902d6ad8168d4da7b` | 34 s |
| Claim Tue 17 Nov (overcast): 9.61%, 0/24 h | 286129 | `192da3d9f6dd6ce5ce48f240859ced75f4dc264d681a219542af01e234251724` | 42 s |
| Attest a second supply point (Mon) | 286133 | `a45b3aeccca279aaa97fe1bf3120a699eebc7313f5ece2c7536d615b41a63db4` | 23 s |
| Claim Mon again with the same certificates | none | refused: `certificate already claimed` | 1 s |

Why Preview and not Preprod: Midnight retired its own Preprod endpoints, and Preprod is now
served through Blockfrost with a project token. Preview is Midnight-hosted and needs none. The
contract, the proofs and the CLI are the same on both; `--network preprod` runs the same scenario
once `BLOCKFROST_PROJECT_ID` is set.

### Audit a real claim yourself

A factory gives its auditor one audit file per claim: the meter-day and certificate openings
behind the public figure. The demo factory is synthetic, so the files for both Preview claims are
published, exactly as the CLI wrote them, in [`deployments/preview-audit/`](deployments/preview-audit/).
They hold no keys or seeds; the certificate secrets in them belong to certificates that are
already spent.

- **In the browser:** the Evidence section's audit card reads the contract from the Preview
  indexer, then checks every opening in the file against it (54 checks for Monday): the meter-day
  is attested, each certificate was issued, is held by the claimant and was spent by this claim,
  and the readings recompute to the public 44.78%. One button halves the 02:00 reading and shows
  the same check failing.
- **From a terminal, with no wallet:** `status` and `audit` only read the public ledger.

```bash
pnpm --filter @hourmark/cli hourmark --network preview audit ../deployments/preview-audit/2026-11-16.json
# checking against contract 644c2efb... (from deployments/preview.json)
# PASS  match recomputes to the public figure  (4478 bps)
# audit package verified against the ledger
```

The contract to check against comes from `--contract` or this repository's record of the run,
never from the file being audited: a factory could otherwise point its auditor at a contract it
deployed itself.

### Local Midnight network (rehearsal)

Node 2.1.101, indexer 4.4.101 and proof server 9.0.2 in Docker, with real proofs. Contract
`2a035d6cf507c7f7b146d3cb74711ec49008edb0dd4c31158395b0c652249153`.

| Step | Block | Transaction hash | Proving and submission |
|---|---|---|---|
| Deploy contract | 120 | `73c5a0488122faecd6e57ed951a31fd5603d12ccc6c6a246e42292df0cd5c1b6` | 18 s |
| Register issuer | 124 | `15f9bb867b976906c4707e2f8453b189f4eaae1992a7bf73a44153081e00adfd` | 23 s |
| Register attestor | 128 | `ef0aff58b09b2bb41a3524599292798396cfa204f4a874f9cce2e1ad738a5d0a` | 24 s |
| Issue 11 certificates (Mon) | 133 | `c99c256d8f14c4ac3716a7876de0fa5d04a04f0efc8fe97d981797ae7d8aef8b` | 30 s |
| Attest meter-day (Mon) | 137 | `0bf4b379b90da331afcd8f77bc9ab7a6a5ee5757422e81b312e2b8db8a1a6220` | 23 s |
| Claim Mon 16 Nov: 44.78%, 7/24 h | 147 | `86a23f6fa35e4fe66209ca2ceb97b89678137efcfbd8b224678941301a091e07` | 60 s |
| Issue 11 certificates (Tue) | 151 | `50912827d072abf5474464f1c79e888ee874b54f164e33c5febaebf887fbd29b` | 23 s |
| Attest meter-day (Tue) | 155 | `58e62cb50909e417c6d880e6bf57397160d1b987a8de0b6c2319173705f4782b` | 23 s |
| Claim Tue 17 Nov (overcast): 9.61%, 0/24 h | 162 | `c82aaba7edddd9069382d7e9fbb13914f8a46953a6db4c2a296468995f65c21b` | 43 s |
| Attest a second supply point (Mon) | 166 | `f7ca9a6e59e18e929147168b3faee7fe64ae8b276cf3b04073746d7bf7c219fd` | 25 s |
| Claim Mon again with the same certificates | none | refused: `certificate already claimed` | 1 s |

A refused claim never reaches the chain: the circuit fails before a proof can exist, so the
wallet cannot build the transaction.

## Repository layout

| Path | What it is |
|---|---|
| [`contract/`](contract/) | `hourmark.compact`, compiled output, witnesses, and `HourmarkSimulator` (runs the compiled circuits in memory, immutable) |
| [`sdk/`](sdk/) | `@hourmark/sdk`: EnergyTag-style GC bundle import and export, meter CSV parsing (30-minute or hourly, exact decimals), hourly matching, `planClaim`, `preflightClaim`, audit packages and `verifyAuditPackage` |
| [`cli/`](cli/) | `hourmark` CLI over Midnight.js 5: `init-wallet`, `wallet`, `demo`, `status`, `audit`, `keys` |
| [`demo/`](demo/) | `@hourmark/demo`: the scenario and data shared by the CLI and the browser |
| [`web/`](web/) | React app: the story page (scroll-driven, GSAP; every figure computed from the demo week or the Preview run record) and the no-wallet demo with six cheating attempts |
| [`data/tepco/`](data/tepco/) | TEPCO Power Grid area supply-demand results, 16-22 Nov 2026, unchanged, with provenance |
| [`infra/compose.yml`](infra/compose.yml) | Local Midnight network on non-default ports |
| [`deployments/`](deployments/) | Public records of each run |

## Quick start

Requirements: Node.js 22+, pnpm 9. For compiling the contract or running a network: WSL 2 or
Linux with Docker, and the Compact toolchain 0.36.1 (`scripts/setup-toolchain.sh`).

```bash
pnpm install
pnpm test                                   # every package
pnpm --filter @hourmark/web dev             # http://localhost:5199, demo at /#/demo
```

The web app is static. [`vercel.json`](vercel.json) builds it on Vercel from the repository root
(install, `pnpm --filter @hourmark/web build`, serve `web/dist`). To serve it under a sub-path
instead, such as GitHub Pages, set `HOURMARK_BASE` (for example `/hourly-power-proof/`).

Compile the contract (inside WSL or Linux):

```bash
bash scripts/compile.sh                     # writes contract/src/managed/hourmark, keys included
```

### Run the whole scenario on a local Midnight network

```bash
bash scripts/local-network.sh up            # node :19944, indexer :18088, proof server :16300
pnpm --filter @hourmark/cli hourmark --network local demo --days 2
pnpm --filter @hourmark/cli hourmark --network local status
pnpm --filter @hourmark/cli hourmark --network local audit ../.hourmark/local/audit/2026-11-16.json
```

`status` and `audit` read the public ledger through the indexer only, so they need no wallet
and no funds.

On WSL, if Windows does not forward `localhost` to the new ports, set
`HOURMARK_LOCAL_HOST` to the WSL address.

### Run it on a public network

Midnight retired its own Preprod endpoints in October 2026; Blockfrost serves Preprod now and
needs a project token. Preview is Midnight-hosted and needs none. Both run ledger 9.

```bash
# 1. create a fee wallet; the seed goes into .env.<network> (gitignored, owner-only) and is never printed
pnpm --filter @hourmark/cli hourmark --network preview init-wallet
pnpm --filter @hourmark/cli hourmark --network preview wallet        # prints the address only
# 2. fund that address from the faucet in a browser, then check:
pnpm --filter @hourmark/cli hourmark --network preview wallet --sync
# 3. run a proof server 9.0.2 (or point HOURMARK_PROOF_SERVER at one) and run the scenario
pnpm --filter @hourmark/cli hourmark --network preview demo --days 2
```

For Preprod, add `BLOCKFROST_PROJECT_ID` (a Midnight Preprod project id from blockfrost.io) to
`.env.preprod`. The CLI strips the token from every log line and error.

The first sync replays the network's history before the wallet can pay a fee. On Preview in
November 2026 that took about 14 minutes on a laptop, with the Node heap under 250 MB; the CLI
prints each wallet's progress every 30 seconds. Two things keep it finishing: the CLI builds its
wallets with a transaction-history store that keeps nothing (testkit-js's default holds every
wallet transaction in memory, which grows with the chain), and it waits for the sync with an
overall limit of 90 minutes rather than testkit's 90-second idle timeout.

## Integrating

```ts
import { importGcBundle, parseMeterCsv, buildMeterDay, planClaim, preflightClaim, parseAuditPackage, verifyAuditPackage } from '@hourmark/sdk';

const held = await Promise.all(registryExport.map((b) => importGcBundle(b))); // one hour per bundle, tree_index required
const readings = parseMeterCsv(meterCsv, '2026-11-16');                       // 48 half-hour kWh rows or 24 hourly rows
const meterDay = await buildMeterDay(readings, factoryPublicKey, 'SUPPLY-POINT-ID');
const plan = planClaim({ meterDay, meterDayIndex, holdings: held, ledger });  // one certificate per hour, the largest
const problems = preflightClaim(plan, ledger);                                // [] means the circuit will accept it
const pkg = parseAuditPackage(fileText);                                      // auditor side: validated, untrusted input
const report = verifyAuditPackage(ledger, pkg, { contractAddress });          // address from a source the auditor trusts
```

The GC bundle schema follows EnergyTag GC Scheme Standard attribute names where they fit
(`certificate_bundle_id`, `issuing_body`, `production_device`, `production_starting_interval`,
`bundle_quantity_wh`, `account_holder`). Inputs are validated with zod; amounts are exact. Audit
files are validated field by field too (byte lengths, 32-bit and tree-index bounds, 24 readings,
no certificate listed twice, no unknown keys, 1 MB cap), because an auditor receives them from
the party being audited.

## Tests

| Package | Tests | What they cover |
|---|---|---|
| contract | 43 | Registry auth, issuance and batches, attestation, honest claims, 0% and 100% days, double claims across meters, wrong hour, foreign holder, non-renewable, over- and understated match, unattested meter-days, dishonest-prover path attacks, padding cannot burn a real certificate, random property cases |
| sdk | 27 | GC and meter adapters, exact kWh parsing, planning, preflight, audit export and verification, tampered packages, the audit-file schema (bounds, duplicates, unknown keys, size, files written while a library had patched `BigInt.prototype.toJSON`), the audited contract address |
| demo | 8 | TEPCO extract shape, synthetic plant, the week's volume-vs-hourly story |
| cli | 24 | Local state round trip (owner-only files), public records without secrets, network config, token redaction, wallet env files, wallet configuration parity with testkit-js (minus the history store), sync progress reporting, the audit target never taken from the package |
| web | 69 | The story page's figures recomputed with the circuit's rule (the playground at 1x reproduces 100.00% and 40.59%, Monday reproduces the Preview claim's 44.78%), every section with reduced motion and with motion on, the browser engine with real circuits, all six cheating attempts refused with the contract's own message, ledger view, React hooks, formatting, the live ledger read (decoding real captured contract states, untrusted indexer replies, timeouts, a newer read winning over a late one, abort on unmount), and the audit card: both published Preview packages verified against the state captured from the public Preview indexer, an altered package and a wrong contract failing, stale results cleared after a new read |

Every package enforces 80% coverage. CI runs typecheck, tests with coverage and the web build on
every push.

## Trust model and limits

- **Trusted:** the registry issues certificates honestly; the meter-data provider attests real
  readings; the operator registers the right keys. Hourmark does not make a faulty meter correct.
  It stops a factory changing attested readings, inventing certificates, moving them between hours,
  using someone else's, counting fossil ones, or counting any certificate twice.
- **Removing an issuer is not retroactive.** Certificates it issued before removal stay
  claimable, because checking the issuer at claim time would reveal which hours carried a
  certificate. A compromised registry calls for a new deployment or a revocation list; neither is
  built yet.
- **One certificate per hour per claim.** The largest eligible bundle is used.
- **Capacity:** 65,536 leaves per tree per deployment; up to 12 certificates per issuance call.
- **Hashing:** leaves use Compact's transient commitment, which is cheaper in circuits but not
  guaranteed stable across compiler upgrades; a production deployment would pin the compiler or
  move leaves to persistent hashes.
- **Proving cost:** the claim circuit's prover key is about 90 MB; a claim takes about a minute on a
  laptop with a local proof server.
- **Not yet connected** to any real registry or utility. Certificates in the demo are issued by a
  demo key.

## Roadmap

1. A hosted demo whose Evidence section reads the Preview contract live (the live read is built
   and works against Preview), then Preprod and mainnet deployments.
2. Several certificates per hour (sum of bundles) and partial certificate consumption.
3. Registry and meter-data adapters built with a pilot partner, starting with a Japanese
   manufacturer's supplier programme.
4. Selective disclosure to a buyer: prove a supplier's monthly hourly-match figure to a named
   customer without revealing daily records.

## Data

- `data/tepco/area-supply-2026-11-16_22.csv`: TEPCO Power Grid, Inc., area supply and demand
  results (エリア需給実績データ), Tokyo service area, 30-minute values in MW, unchanged.
  Source file `eria_jukyu_202611_03.csv`, listed at
  https://www.tepco.co.jp/forecast/html/area_jukyu-j.html, retrieved 2026-11-26.
- Factory load: synthetic, generated deterministically by `@hourmark/demo`. Not measured data
  from any real site.
- `deployments/preview-audit/*.json`: the synthetic factory's audit files from the Preview run,
  as the CLI wrote them.
- `web/test/fixtures/preview-contract-action.json`: the contract's state as returned by the
  public Preview indexer after the run (last transaction at block 286133), used to test the
  audit card offline.

## License

Apache-2.0. See [LICENSE](LICENSE).
