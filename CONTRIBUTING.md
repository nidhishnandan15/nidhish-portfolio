# Contributing

This is a personal site, so the process is short. It is documented because the
content is large enough that conventions matter.

## Setting up

```bash
nvm use          # Node 22; Node 20 is also supported
npm ci
npm run dev
```

## Before you push

```bash
npm run verify   # typecheck, tests, build — the same gates CI runs
```

## Where content lives

All content is in `data/`. No copy is embedded in components.

| File | Holds |
| --- | --- |
| `data/profile.ts` | Identity, contact, metrics, roles, education, capabilities |
| `data/types.ts` | Record shape — read this before adding a record |
| `data/status.ts` | How each status is labelled and explained |
| `data/arch.ts` | The schematic DSL |
| `data/projects/*.ts` | The 85 records |
| `data/projects/index.ts` | Assembly, counts and lookups |

### Adding a record

Append to the relevant file with a new `ref` and a unique `slug`. The work
list, sitemap and static routes all derive from the data.

The test suite enforces the things that fail silently: unique slugs and refs,
URL-safe slugs, every architecture edge pointing at a node that exists, no
empty layers, no self-loops, and the counts the site claims on screen. Run
`npm run test` after a content change — a mistyped node id will not throw, but
it will drop a connection from a diagram.

### Status

Four states exist in the type; two are in use. `delivered` means shipped for a
client. `completed` means the architecture was authored end to end. Both read
as finished work, and the distinction is deliberate — do not collapse them.

## Reporting a security issue

See [SECURITY.md](SECURITY.md).
