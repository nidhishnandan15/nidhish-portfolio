# Nidhish Nandan — portfolio

An enterprise-grade personal portfolio built as a **drawing register**: numbered records, each
carrying a problem, an approach, a build sequence, a live architecture schematic, technology
choices and a risk position.

- **85 records** — 50 engineering, 35 AI
- **14 delivered engagements** drawn from the CV
- **71 solution blueprints** — ground-up architectures authored for emerging industries and
  technologies

Delivered work and blueprints are labelled distinctly everywhere they appear. A blueprint page
carries an explicit notice stating it is a design artefact, not a client engagement.

## Stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript strict |
| Styling | Hand-written CSS with design tokens — no utility framework |
| Type | Archivo (display), IBM Plex Sans (text), IBM Plex Mono (drawing annotation) |
| Effects | Canvas 2D schematic engine, three.js blueprint depth field |
| Hosting | Vercel |

## Design

A cyanotype drafting sheet, dark by default with a true light alternate. One bold moment — the
self-drawing architecture schematic with live signal pulses — and everything around it kept quiet.
Projects render as a numbered register rather than identical cards, because the numbering is a real
sequence.

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build, prerenders all 85 record pages
npm run typecheck
```

## Editing the content

All content lives in `data/` — no content is embedded in components.

| File | Holds |
| --- | --- |
| `data/profile.ts` | Identity, contact, metrics, roles, education, the capability matrix |
| `data/types.ts` | Record shape — read this before adding a record |
| `data/arch.ts` | The schematic DSL |
| `data/projects/eng-*.ts` | The 50 engineering records |
| `data/projects/ai-*.ts` | The 35 AI records |
| `data/projects/index.ts` | Assembly, counts and lookups |

### Adding a record

Append to the relevant file with a new `ref` (`ENG-0xx` / `AI-0xx`) and a unique `slug`. The
register, command palette, sitemap and static routes all derive from the data, so nothing else
needs changing.

### The schematic DSL

```ts
architecture: arch(
  [
    // id, label, layer (0 = top), position 0–1 across the layer, kind, optional hover note
    ["web", "Web app", 0, 0.2, "client"],
    ["api", "API gateway", 1, 0.5, "edge", "AuthN and tenant resolution"],
  ],
  [
    "web>api:HTTPS",   // solid trace, annotated
    "api~bus:events",  // dashed trace = asynchronous
  ],
)
```

Kinds: `client`, `edge`, `service`, `data`, `external`, `model`, `ops`. Each gets its own colour
and the `external` kind draws with a dashed border.

## Contact form

`app/api/contact/route.ts` sends through [Resend](https://resend.com) when two environment
variables are set in Vercel:

```
RESEND_API_KEY=re_xxxxxxxx
CONTACT_FROM=Portfolio <site@yourdomain.com>
```

Until they are set, the form returns a clear "not wired up yet" state and offers the visitor a
pre-filled `mailto:` instead — it never pretends a message was delivered. Direct email, phone,
LinkedIn and GitHub are shown on the contact page regardless.

## Accessibility and performance

- Dark and light both meet WCAG AA contrast for body text.
- `prefers-reduced-motion` disables the WebGL field, the schematic animation and all reveals.
- The schematic carries a full screen-reader description of every node and connection.
- Skip link, visible focus rings, keyboard-navigable command palette (⌘K).
- The WebGL field does not run below 760px.
