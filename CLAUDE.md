# CLAUDE.md — MondShield Web (Frontend)

Project guidance for Claude Code. Read this before writing or editing code.

> This is the **frontend repo** (`mondshield-web`). The backend lives in a SEPARATE repo
> (`mondshield-api`, .NET/Windows). This app only renders what the API returns — it does NOT
> own business rules, money math, or stage logic. That all lives server-side.

## Authoritative design docs (read these first, they win over this file on visuals)
- **`design-system.md`** — the MondFx Design System. AUTHORITATIVE for every visual/technical UI
  decision: tokens, Tailwind v4 `@theme`, components, i18n, RTL, motion, accessibility, QA. Do not
  invent colors, radii, shadows, fonts, or components it already defines. If unsure, it wins.
- **`MONDSHIELD_DESIGN_BRIEF.md`** — product-level supplement: the screens, the 6-stage model, and
  the three MondShield-specific concepts (balance composition, stage ladder, pending states).

## What this app is
Two role-gated panels for the MondShield account product (an insurance-style layer on MT5 trading
accounts):
- **User panel** — trader views account status, stage, balance composition, submits compensation
  requests, requests profit withdrawals, sees history.
- **Admin panel** — staff process worklists: KYC review, MT5 provisioning, deposit confirmation,
  compensation review, manual withdrawals; monitor the per-person compensation cap.
NOT building trading/charts/orders — those live in MT5.

## Stack (from the design system — do not deviate)
- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript 5
- **Styling:** Tailwind v4 via the `@theme` directive + `tokens.css` (copy verbatim from the design
  system; no hex codes outside that file)
- **i18n:** `next-intl` — 5 locales (en, ar, hi, fa, ur); fa/ar/ur are RTL. Mandatory, not optional.
- **Data fetching:** TanStack Query over the generated API client
- **Forms:** `react-hook-form` + `zod` (design-system `Field` anatomy; no raw `<input>`)
- **Charts:** `recharts` (or `lightweight-charts` where specified)
- **Icons:** `lucide-react` only (16/20/24, 1.5–1.6 stroke)
- Do NOT add other UI libraries, CSS frameworks, animation libraries, or icon sets. (shadcn is
  allowed ONLY if every component is fully restyled to the tokens.)

## Two panels — one repo, two build/deploy targets
Both panels live in THIS repo and share the app shell, API client, auth, i18n, and design system.
Split by route + deployment, NOT by repo.

```
mondshield-web/
├── app/[locale]/           next-intl locale segment (layout sets <html lang dir>)
│   ├── (user)/             trader routes
│   └── (admin)/            staff routes (stricter access, separate subdomain)
├── components/             shared UI built from the design system primitives
├── lib/
│   ├── api/                GENERATED client + query hooks (never hand-edit generated files)
│   └── auth/                JWT handling, route guards
├── messages/               <locale>.json — en.json is source of truth
├── i18n/                   routing.ts, request.ts (next-intl)
└── app/styles/tokens.css   design tokens (verbatim from design system)
```
Admin on a separate subdomain with stricter access is a deploy concern, not a repo split.

## API CONTRACT — the most important rule
The backend publishes an **OpenAPI/Swagger spec** as the contract between the two repos.
- The typed API client is **GENERATED from that spec** (e.g. `openapi-typescript` or `nswag`).
- **NEVER hand-write API request/response types.** Generate them; hand-written types drift and cause
  silent runtime breakage.
- When the backend updates its committed OpenAPI spec, **regenerate the client** here. A changed
  contract should produce TypeScript compile errors — that's the safety net working.
- Keep generated files in a marked folder (e.g. `lib/api/generated/`); never edit by hand — wrap
  them with query hooks.

## Domain context (only what the UI needs)
The frontend renders server-provided values; it does NOT recompute money or stage logic.
- **Stages (6, bidirectional):** Revival, Rebuild, Stage 1, Stage 2, Stage 3, VIP/Golden Peak; each
  has coverage % and broker-share %. Up = by profit; down = by compensation. Display current stage,
  its params, and eligibility as returned by the API. Encode stages with position + label + neutral
  chrome (per the brief) — NOT invented per-stage colors.
- **Balance composition:** the balance is 4 buckets — insured capital, compensation money, profit,
  commission. The API returns the breakdown; the UI displays the split clearly (which money is
  insured vs not). Built from the KPI card + a segmented bar + labelled rows, neutral tokens only.
- **Compensation request:** eligibility + amounts are decided by the backend. UI shows whether the
  user can submit, and renders status (SUBMITTED → UNDER_REVIEW → APPROVED/REJECTED → PAID).
- **Payout dates:** compensation pays only on the 27th/28th — surface the API-provided date; do not
  compute client-side.
- **Admin review:** show computed coverage/capped amounts and remaining $5,000 cap from the API.

> Do NOT reimplement money rules client-side beyond basic UX hints. The backend is source of truth.

## Conventions
- TypeScript strict mode. All server state via TanStack Query; no ad-hoc fetch in components.
- Logical CSS utilities only (`ps-`, `pe-`, `start-`, `end-`, `text-start`). Physical (`pl-`, `ml-`,
  `left-`, `text-right`) is a blocker — breaks RTL.
- All user-facing copy via `next-intl`; no hardcoded strings; ICU placeholders, no concatenation.
- Money displayed exactly as the API returns it — format for display only, never do financial
  arithmetic on the client. Western numerals + `tabular-nums` for all money/prices.
- Role gating on routes; never rely on hiding UI alone for admin protection (backend authorizes
  every admin action regardless).
- Test every screen in at least one RTL locale (fa/ar) and in dark mode before considering it done.
- 'use client' only where needed; server-paginate long tables/lists.

## Notes / context
- Backend is Windows-only (MT5 Manager DLL) in a separate repo — doesn't affect this app, but
  explains the repo split.
- The MondShield source spec is in Persian; RTL is a first-class case here.
- Repo names (`mondshield-*`) are placeholders; may be renamed to a neutral codename later.
