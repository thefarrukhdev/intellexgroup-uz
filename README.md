# INTELLEX — `intellexgroup.uz`

Corporate site of **INTELLEX GROUP MChJ** (Samarkand): an engineering studio that builds and runs
web platforms, mobile apps and CRM/ERP systems, including its own products **Safaar** and **Baito**.

Next.js 16 (App Router, Turbopack) · React 19.3 · TypeScript (`strict`, `noUncheckedIndexedAccess`) ·
Tailwind CSS v4 · next-intl (UZ / RU / EN) · WebGL2 · Vitest.

## Getting started

```bash
bun install
cp .env.example .env.local   # optional: Telegram lead delivery
bun run dev                  # http://localhost:3010
```

| Script               | What it does                                                          |
| -------------------- | --------------------------------------------------------------------- |
| `bun run check`      | typecheck + lint + format check + i18n parity + tests (run before PR) |
| `bun run test`       | Vitest unit tests (`*.test.ts` next to the code)                      |
| `bun run i18n:check` | every locale has exactly the keys of `en.json`                        |
| `bun run knip`       | unused files, exports and dependencies                                |
| `bun run format`     | Prettier, with Tailwind class sorting                                 |
| `bun run build`      | production build                                                      |

## Architecture

```
src/
  app/            Routing only: pages, layouts, metadata, route handlers. Thin; composes features.
  layout/         App shell: header, footer, locale switcher. Composes features (contact, brand).
  features/       Vertical slices, each owning its UI, logic and tests.
    brand/          logo + halftone globe mark
    contact/        lead form (client) · schema (shared) · server/ (env, rate limit, Telegram, handler)
    girih/          8-fold girih lattice: geometry, GLSL, WebGL renderer, lamp, SVG fallback
    home/           home page sections
    legal/          FAQ / privacy / terms frame and page factories
    work/           case-study building blocks, view-transition names
  components/     Shared, feature-agnostic UI: ui/ primitives, motion/ (smooth scroll).
  hooks/          Shared React hooks.
  content/        Static domain data (services, ventures, process, metrics, integrations). No React.
  config/         Site constants (canonical URL, legal entity) and navigation order.
  i18n/           next-intl routing, typed messages, `resolveLocale`.
  lib/            Framework-light utilities: cn, format, seo, canvas lifecycle.
  messages/       uz / ru / en catalogues (en.json is the typed reference).
scripts/          Repo tooling (message parity check).
```

**Dependency direction** — imports only point down this list; ESLint enforces it
(`no-restricted-imports` in `eslint.config.mjs`):

```
app → layout → features → components / hooks → lib / content / config / i18n
```

### Conventions

- **Server first.** Components are Server Components unless they need state, effects or browser
  APIs; `"use client"` sits on the smallest leaf that needs it.
- **Typed copy.** `src/i18n/next-intl.d.ts` types every `t("…")` key against `en.json`; a missing or
  misspelled key fails `tsc`. Domain ids (`ServiceId`, `VentureId`, …) are `as const` unions, so
  template keys like ``t(`items.${id}.title`)`` are checked too.
- **One source of truth.** Section numbering comes from `config/navigation.ts`; contact topics are
  derived from `content/services.ts`; phone/email hrefs are derived in `config/site.ts`.
- **Surface semantics.** Components that adapt to their background take `surface` / `tone` =
  the background (`"dark"` | `"light"`), never the text colour. Sections set `data-tone`, which the
  header samples to pick its contrast.
- **Motion is progressive.** Reveal states apply only under `@media (scripting: enabled)` (no inline script); scroll-driven animations sit
  behind `@supports (animation-timeline: view())`; everything respects `prefers-reduced-motion`.
- **Pure logic is tested.** Rate limiter, IP resolution, Telegram formatting, request handler,
  girih geometry, lamp and scene state are framework-free and covered by Vitest.

## Audits

Run these against a production server (`bun run build && bun run start`); both exit non-zero on a
problem. `BASE` points them at another origin, for example the live site.

- `bun run audit:responsive` opens every route in every locale on 25 screen sizes (280px foldables
  to 4K) and reports clipped or off-screen text, sideways scroll, small touch targets, blocks taller
  than the screen and contact-dialog problems. `FONT=24` repeats it with enlarged text. Needs a
  local Chrome (`CHROME_PATH` if it is not found).
- `bun run audit:seo` follows the sitemap and checks titles, descriptions, canonical and hreflang
  links, share images, structured data and `llms.txt`.

## Contact pipeline

`POST /api/contact` → `features/contact/server/handle-contact.ts`:
content-type check (415) → per-instance rate limit with `Retry-After` (429) → honeypot (silent 200)
→ zod validation (400) → Telegram delivery (502 HTTP error / 504 timeout or network).
Without Telegram credentials it returns **503 in production** and logs no personal data.

The rate limiter lives in memory per serverless instance; for strict limits back it with a shared
store (e.g. Upstash Redis) behind the same `RateLimiter` interface.

## Environment

See [`.env.example`](.env.example):

- `NEXT_PUBLIC_SITE_URL` — canonical origin (default `https://www.intellexgroup.uz`)
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` — lead delivery (required in production)
