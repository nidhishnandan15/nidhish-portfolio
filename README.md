# Nidhish Nandan — portfolio

[![CI](https://github.com/nidhishnandan15/nidhish-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/nidhishnandan15/nidhish-portfolio/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-orange.svg)](LICENSE)

The portfolio of a Technical Program Manager and Solutions Architect.
**[nidhish-portfolio-lake.vercel.app](https://nidhish-portfolio-lake.vercel.app)**

85 pieces of work across 58 industries — 14 delivered for clients and running
in production, 71 enterprise architectures authored end to end. Each one
carries the problem, the approach, a phased build sequence, a live
architecture diagram, the technology choices, the outcomes, and the risks with
their mitigations.

## Two statuses, deliberately distinct

| Status | Means |
| --- | --- |
| **Delivered** | Shipped for a client and running in production |
| **Completed** | The enterprise architecture was authored end to end |

Both are finished work. The distinction is kept because "I designed this" and
"I shipped this for a paying client" are different claims, and the second is
the one that gets tested in an interview. Do not collapse them.

## Stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js 16 App Router, React 19, TypeScript strict |
| Styling | Hand-written CSS with design tokens, no utility framework |
| Type | Archivo for display, IBM Plex Sans for text |
| 3D | three.js — a sphere whose tiles are the architecture diagrams themselves |
| Diagrams | A Canvas 2D engine driven by the same data that renders the sphere |
| Hosting | Vercel |

## Design

Orange on a warm near-black. The hero is a full orange field with white type;
the sections below are dark and quiet so the one bold moment stays bold.

**Every colour pair was measured rather than chosen by eye.** The brand orange
`#ff6a1f` gives white a contrast ratio of 2.86, which fails WCAG AA even at
the relaxed 3:1 threshold for large display type — so the hero block uses a
deeper `#c94705` where white measures 4.79 and passes for body text. The
brighter orange remains the accent everywhere else. Light mode cannot use the
brand orange as text at all and falls back to `#c24108` at 5.18.

The portrait is cut out with the Vision framework's foreground instance mask —
see [`tools/`](tools/).

## Running it

```bash
nvm use            # Node 22; Node 20 is also supported
npm ci
npm run dev        # http://localhost:3000
npm run verify     # typecheck, tests, build — the same gates CI runs
```

## Where the content lives

All of it is in `data/`. No copy is embedded in a component.

| File | Holds |
| --- | --- |
| `data/profile.ts` | Identity, contact, metrics, roles, education, capabilities |
| `data/types.ts` | Record shape — read before adding a record |
| `data/status.ts` | How each status is labelled and explained |
| `data/arch.ts` | The architecture diagram DSL |
| `data/projects/*.ts` | The 85 records |
| `data/projects/index.ts` | Assembly, counts and lookups |

### The diagram DSL

```ts
architecture: arch(
  [
    // id, label, layer (0 = top), position 0–1 across the layer, kind, note
    ["web", "Web app", 0, 0.2, "client"],
    ["api", "API gateway", 1, 0.5, "edge", "AuthN and tenant resolution"],
  ],
  [
    "web>api:HTTPS",   // solid trace, annotated
    "api~bus:events",  // dashed = asynchronous
  ],
)
```

Kinds: `client`, `edge`, `service`, `data`, `external`, `model`, `ops`.

## Tests

38 tests, run by `npm run test`. They target the things that fail **silently**
in a content-heavy site:

- Duplicate or non-URL-safe slugs, duplicate references
- Architecture edges pointing at node ids that do not exist — a typo does not
  throw, it quietly drops a connection from a diagram
- Empty layers, self-loops, out-of-range positions
- Missing required fields, phases without artefacts, risks without mitigations
- **The counts the site states on screen**, asserted against the data, so the
  home page cannot claim a number the register does not hold

CI runs typecheck, tests with coverage, build on Node 20 and 22, and a
production dependency audit that fails on moderate or higher.

## Contact form

`app/api/contact/route.ts` sends through [Resend](https://resend.com) and needs
one environment variable:

```
RESEND_API_KEY=re_xxxxxxxx
```

The sender defaults to `onboarding@resend.dev`, which needs no domain — Resend
delivers from it only to the address the account is registered to, which is
where this form sends. Set `CONTACT_FROM` once a branded domain is verified.

Until a key is set the form says so plainly and offers a pre-filled `mailto:`
rather than pretending to send. Inputs are bounded, callers are rate limited,
newlines are stripped from header-bound values, and provider errors are logged
rather than returned.

Check configuration without sending anything:

```bash
curl -s https://nidhish-portfolio-lake.vercel.app/api/contact/
```

## Accessibility

- Dark and light both meet WCAG AA for body text; every pair was measured.
- No control under 44 × 44, verified at 375, 768 and 1024.
- No horizontal overflow at any breakpoint.
- `prefers-reduced-motion` renders the 3D as a single still frame and disables
  every transition.
- Below 760px the three.js import never happens — phones do not download
  146 KB for a background effect.
- Each architecture diagram has a readable text version, not just a
  screen-reader-only one, because a touch user has no hover to recover a
  truncated label.

## Licence

[MIT](LICENSE) for the code. The written content — project descriptions,
architectures and biography — is the author's own work and is not covered by
it.
