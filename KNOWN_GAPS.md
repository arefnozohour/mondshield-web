# Known gaps

Every gap here exists because the backend has no endpoint (or no stored data) to support it
honestly — none of these are UI TODOs, they're missing API surface. Each is also marked with a
`// TODO(gap): ...` comment at its call site in code. Nothing here is faked with fabricated data.

## Trader dashboard

- **"This cycle" P&L / level-up eligibility** — the prototype's demo shows a live day-counter and
  profit-vs-target box. There's no cycle tracker or MT5 trade-history polling in this build (no
  trading integration at all — out of scope per `CLAUDE.md`), so the dashboard ships a clearly
  labeled placeholder card instead of inventing numbers. `app/(trader)/dashboard/page.tsx`.

## Onboarding

- **No interactive KYC wizard.** `ApproveKyc`/`ProvisionMt5`/`Activate` are admin-only actions;
  there is no trader-facing submission endpoint (document upload, address form, deposit-method
  selection). The onboarding page is 4 real read-only status screens that poll `GET
  /api/accounts/me` and switch on `status` — this is the single biggest gap in the build.
  `FileDropzone`/`Listbox` UI primitives exist (`components/ui/`) as reusable scaffolding but are
  **not wired into any submission flow**, because that flow doesn't exist server-side.
  `app/(trader)/onboarding/page.tsx`.
- Status copy is written to not imply automation that doesn't exist — e.g. the `Provisioned`
  state tells the trader to send their deposit externally, it doesn't claim to have detected a
  transfer.

## History

- **CLOSED.** History is now a unified activity feed (deposits, compensation, profit, commission,
  withdrawals, and stage changes) backed by `GET /api/accounts/me/activity`, which merges the
  ledger and stage-transition audit logs. In-flight (not-yet-settled) compensation/withdrawal
  requests still surface their live status on their own action pages rather than in this feed, by
  design — settled facts only, to avoid double-counting. `app/(trader)/history/page.tsx`.

## Admin worklist

- **Trader-name join — CLOSED.** Admin account endpoints (`GET /api/admin/accounts/{id}` and
  `queue/onboarding`) now join `AppUser` and return `email` + `fullName`; `AccountResponse`
  carries them. Every admin screen (worklist rows, `TraderIdentityCard`, account detail) shows the
  real trader name + email. `/auth/me` and the login/register responses also now carry `fullName`,
  so the sidebar/topbar and the login toast greet by name. Only the compensation-review and
  withdrawals *queue tables* still show a shortened account ID (those rows come from the
  compensation/withdrawal DTOs, which aren't identity-joined — but clicking through to the detail
  view shows the full name). `components/domain/TraderIdentityCard.tsx`.
- **Provisioning identity autofill — partially closed.** The admin can now *see* the trader's
  submitted name + email on the account before provisioning (they render in the onboarding-queue
  row). The provision-MT5 form still takes typed input rather than pre-filling — a small follow-up.
  `app/(admin)/admin/page.tsx`.

## Admin compensation review

- **No "Undo decision."** The prototype's demo has an undo button on the decided state; the real
  backend has no revert endpoint (approve/reject are one-way state transitions enforced
  server-side), so it's removed entirely rather than shown and silently failing.
  `app/(admin)/admin/compensation/[id]/page.tsx`.
- **Cap-tracker lookup is a 2-hop fetch.** `GET /api/admin/compensation-requests/cap-trackers`
  returns every tracker keyed by `userId`, not `accountId` — the page first resolves
  `accountId → userId` via `GET /api/admin/accounts/{accountId}`, then filters the tracker list
  client-side. Implemented as a dependent query in `lib/api/hooks/useAdminCompensation.ts`.

## Admin account detail

- **"Recent activity" — CLOSED.** Now backed by `GET /api/admin/accounts/{id}/activity` (the
  same merged ledger + stage-transition feed as the trader History screen). "Open items" still
  uses the review queue filtered by `accountId` (there's no dedicated per-account open-items
  endpoint, but the review queue covers it). `app/(admin)/admin/accounts/[id]/page.tsx`.

## Auth architecture (accepted tradeoffs, not bugs)

- **Client-side token storage.** Access token in memory, refresh token in `localStorage` — not
  httpOnly cookies. Accepted XSS tradeoff, documented in `lib/auth/tokenStore.ts`. Revisit if this
  app ever needs a stronger threat model.
- **Rotating refresh tokens + concurrent sessions.** The backend issues a fresh refresh token on
  every `/api/auth/refresh` call and the login endpoint appears to be single-session-per-account
  (a new login invalidates a previous session's refresh token). Logging into the same account
  from two tabs/devices at once, or a `curl` script hitting `/api/Auth/login` for an account
  that's also open in a browser tab, will silently log the browser tab out on its next refresh.
  The frontend handles this correctly (detects the failed refresh, clears state, redirects to
  `/login`) — it's a real single-session design constraint on the backend, not a frontend defect.

## i18n / RTL

- **Not implemented, by explicit product decision.** `CLAUDE.md` and `design-system.md` both
  describe 5-locale RTL support as mandatory; the actual instruction for this build was English
  only, LTR only. No `next-intl`, no locale routing, physical CSS utilities throughout. See the
  "Conventions" section of `README.md`.
