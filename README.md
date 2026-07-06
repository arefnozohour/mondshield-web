# MondShield Web

Trader and admin dashboards for the MondShield account type — a loss-coverage layer on top of
MT5 trading accounts. Next.js 15 (App Router), talking to the `mondshield-api` backend (a
separate repo) through a fully-typed generated client.

See `CLAUDE.md` for the full architecture/decisions record and `KNOWN_GAPS.md` for what's
intentionally missing and why.

## Prerequisites

- Node 20+
- The `mondshield-api` backend running locally at `http://localhost:5259` (see that repo's own
  setup — PostgreSQL connection string + JWT signing key via user-secrets, then `dotnet run
  --project src/MondShield.Api`). The backend must have CORS configured for
  `http://localhost:3000` (already wired in `Program.cs`).

## Setup

```bash
npm install
cp .env.local.example .env.local   # NEXT_PUBLIC_API_BASE_URL, defaults to localhost:5259
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). A visitor is redirected to `/login`; an
authenticated trader lands on `/dashboard`, an admin on `/admin`.

A bootstrap admin is seeded by the backend on first run — check
`mondshield-api/src/MondShield.Api/appsettings.Development.json` under `"Admin"` for the
credentials.

## Regenerating the API client

`lib/api/generated/schema.d.ts` is generated from the backend's live OpenAPI spec — never
hand-edit it. With the backend running:

```bash
npm run generate:api
```

This hits `http://localhost:5259/swagger/v1/swagger.json`. Regenerate and commit the updated
`schema.d.ts` whenever a backend endpoint, request, or response shape changes — an out-of-date
schema silently breaks the typed client (TypeScript won't catch a stale field name against a
schema that just hasn't been regenerated).

`lib/api/generated/client.ts` (the `openapi-fetch` instance + auth middleware) is hand-written
and not regenerated.

## Conventions

- **No i18n/RTL.** Despite `CLAUDE.md`/`design-system.md` describing 5-locale RTL support as
  mandatory, this build is English-only, LTR-only, by explicit product decision — no
  `next-intl`, no locale routing, physical (not logical) CSS utilities throughout
  (`pl-`/`text-left`, never `ps-`/`text-start`).
- **Server-provided values only.** The frontend never recomputes money or stage-transition
  logic — `lib/calc/previewOnly.ts` mirrors the backend's math for on-screen preview *before*
  submit, but the authoritative numbers always come from the API response after a POST.
- **Tailwind v4 spacing.** Only the standard scale plus `.5/1.5/2.5/3.5` fractional steps exist;
  anything else (e.g. a literal 18px gap) uses an arbitrary value (`gap-[18px]`), not an invented
  class like `gap-4.5`.

## Testing

No test suite by design (standing project preference — see `CLAUDE.md`). Verification is
build + lint (`npm run build`, `npm run lint`) plus manual walkthroughs against the real backend.

**Dev-server note:** don't run `npm run build` while `npm run dev` is also running against the
same `.next` directory — the build output collides with the dev server's own compilation state
and produces stale-chunk 404s / 500s. Stop the dev server first, or build in a separate checkout.
