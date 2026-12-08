# INTELLEX Group (`intellexgroup.uz`)

Official corporate and venture-studio web platform for **INTELLEX GROUP LLC** (`"INTELLEX GROUP" MChJ`, Samarkand, Uzbekistan).

Built with **Next.js 16 (App Router + Turbopack)**, **React 19**, **TypeScript (`strict: true`)**, **Tailwind CSS v4**, and **next-intl** with full **UZ / RU / EN** localization.

## Highlights

- **3-Language Architecture (`/uz`, `/ru`, `/en`):** URL-prefixed localization via `next-intl` and Next.js 16 `src/proxy.ts`, complete with `hreflang` alternates, `sitemap.xml`, `robots.txt`, and `Organization` JSON-LD structured data.
- **Cobalt + Obsidian Design System:** Electric Cobalt (`#065bf8`) brand tokens, Light & Dark modes with View Transitions circular reveal, zero-flash initialization script, and self-hosted `Inter` variable `.woff2` font subsets.
- **Asymmetric Studio Showcase:**
  - 3-island floating navigation bar (`SiteHeader`)
  - Split Hero with an interactive **Studio Deck** (`Safaar`, `Baito`, `Studio SLA`)
  - Flagship **Safaar** (`safaar.uz`) browser showcase with live screen switcher (`Home` / `Hotels`) and **Baito** (`baito.uz`) gig-economy preview
  - Bento Services grid (`01`–`06`), high-contrast Obsidian Process & Tech Ecosystem band, Editorial About section, and Quick-Topic Partnership CTA
- **Lead Capture Pipeline (`/api/contact`):** `react-hook-form` + `zod` schema validation (shared client/server), honeypot anti-spam field, IP rate limiting, and Telegram Bot webhook forwarding via environment variables.
- **Dedicated Legal & Help Routes:** `/[locale]/faq`, `/[locale]/privacy`, and `/[locale]/terms`.

## Tech Stack

- **Framework:** Next.js 16.5 (App Router, Turbopack)
- **Language:** TypeScript 5 (`strict: true`, `noUncheckedIndexedAccess: true`)
- **UI & Styling:** React 19, Tailwind CSS v4, Lucide Icons
- **i18n & Validation:** `next-intl`, `react-hook-form`, `zod`

## Getting Started

```bash
# Install dependencies
bun install

# Configure environment variables (optional Telegram lead forwarding)
cp .env.example .env.local

# Run development server
bun run dev

# Verify types, lint, and production build
bun run typecheck
bun run lint
bun run build
```

## Environment Variables

See [`.env.example`](.env.example):

- `NEXT_PUBLIC_SITE_URL` — Public canonical URL (defaults to `https://www.intellexgroup.uz`)
- `TELEGRAM_BOT_TOKEN` — Optional Telegram bot token for `/api/contact` lead notifications
- `TELEGRAM_CHAT_ID` — Optional Telegram target chat/group ID
