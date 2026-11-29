# Brand - Hourmark

_Status: active_

Hourmark proves, hour by hour, that a factory's electricity was matched by renewable
certificates, without publishing its load curve. The look borrows from a utility
datasheet: warm paper, ink, thin rules, figures set in mono. It should feel like
something an energy manager at a Japanese plant would trust, not a crypto launch page.

## Palette

One accent (solar amber) plus two semantic colours. Tokens live in
`web/src/styles/tokens.css`; never write these values inline.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--paper` | `#F6F4EF` | `#0C1420` | Page background |
| `--surface` | `#FFFFFF` | `#121D2C` | Cards and panels |
| `--surface-2` | `#EFECE4` | `#182536` | Insets, table stripes |
| `--ink` | `#0F1B2D` | `#E9EDF3` | Text, primary buttons |
| `--muted` | `#566173` | `#9DA9B9` | Secondary text (AA on paper and surface) |
| `--line` | `#D9D4C7` | `#26354A` | Hairlines |
| `--solar` | `#B87708` | `#E5A93A` | Certificates, matched energy, the one accent |
| `--solar-soft` | `#F2DDB0` | `#4A3814` | Certificate output beyond the hour's load |
| `--solar-ink` | `#7A4D00` | `#F2C46B` | Amber text |
| `--unmatched` | `#7D8796` | `#5E6B7D` | Load with no certificate that hour |
| `--proof` | `#1C7A50` | `#45C08A` | Accepted, verified |
| `--refuse` | `#B3381F` | `#F07B63` | Refused by the contract |

Red means the contract refused something. Green means it accepted or an
auditor check passed. Neither is decoration.

## Typography

- IBM Plex Sans 400, 500, 600 for text. Headings 600 with slight negative tracking.
- IBM Plex Mono 400, 500 for every figure, hash, key and hour label, with
  tabular numerals so columns line up.
- Instrument Sans (variable, self-hosted) 600 for headings and display figures,
  tight tracking.
- Body 16 px, line height 1.55, measure at most 68 characters.

## Voice

- Plain and exact. Say "refused by the contract", not "blocked".
- Every number says what it is and where it came from.
- Label synthetic data as synthetic every time it appears.
- No hype words, no emoji, no exclamation marks.

## Shape

- Radius 8 px for cards, 6 px for buttons and chips.
- 1 px borders, no shadows except overlays.
- Motion: see Daylight below. Nothing moves under `prefers-reduced-motion: reduce`.

## Daylight (the story page)

The metaphor is the sun's path through one day: hourly matching asks whether
the sun was up when the machines ran. The mark at full size is the hero.

- Night sections (`.night`) use the dark tokens; `--night`, `--dusk`, `--sun`
  and `--dawn` live in `tokens.css`. Amber is the only light.
- Easing: one family, expo (`expo.out` to enter, `expo.inOut` to travel).
- Durations: fast 200 ms (state changes), medium 600 ms (entrances),
  slow 1600 ms (the day passing).
- Character: sunrise. Nothing snaps; things brighten.
- Only transform and opacity animate. Loops pause off screen.
- Signature moment: scroll is the clock. The hero ring lights hour by hour,
  each mark by the share of that hour's load its own certificates covered.
- Every number on the page comes from the demo week, the Preview run record or
  the test suite. No logos, quotes or invented figures.
