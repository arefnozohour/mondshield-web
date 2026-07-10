# MondShield Web — Architecture Graph

Auto-generated dependency & architecture map of the `mondshield-web` codebase
(`/graphify .`). Next.js 15 App Router frontend for the MondShield loss-coverage
product, talking to the separate `mondshield-api` backend through a fully-typed
generated client.

> Render tip: open this file in a Mermaid-aware viewer (VS Code Markdown Preview
> Mermaid Support, GitHub, etc.). Each diagram is independent.

---

## 1. High-level layers

```mermaid
graph TD
    subgraph External
        API["mondshield-api backend<br/>(REST @ NEXT_PUBLIC_API_BASE_URL)"]
    end

    subgraph "App Router (app/)"
        ROOT["Root layout + providers"]
        AUTHG["(auth) group<br/>login / register"]
        TRADERG["(trader) group<br/>dashboard / compensation<br/>withdraw / history / onboarding"]
        ADMING["(admin) group<br/>review / accounts / compensation"]
    end

    subgraph "Components (components/)"
        AUTHC["auth/<br/>Provider + route guards"]
        LAYOUT["layout/<br/>Sidebar / TopBar / MobileNav"]
        DOMAIN["domain/<br/>Stage, Balance, Activity, Stepper"]
        UI["ui/<br/>design-system primitives"]
    end

    subgraph "Lib (lib/)"
        HOOKS["api/hooks/<br/>react-query data hooks"]
        CLIENT["api/generated/<br/>client.ts + schema.d.ts"]
        TOKEN["auth/tokenStore + constants"]
        STAGES["stages/stageConfig"]
        CALC["calc/previewOnly"]
        FORMAT["format.ts"]
        QUERY["query/queryClient"]
        TYPES["api/domainTypes"]
    end

    ROOT --> QUERY
    ROOT --> AUTHC
    ROOT --> UI

    AUTHG --> LAYOUT
    AUTHG --> UI
    AUTHG --> HOOKS
    TRADERG --> AUTHC
    TRADERG --> LAYOUT
    TRADERG --> DOMAIN
    TRADERG --> UI
    TRADERG --> HOOKS
    TRADERG --> STAGES
    TRADERG --> CALC
    ADMING --> AUTHC
    ADMING --> LAYOUT
    ADMING --> DOMAIN
    ADMING --> UI
    ADMING --> HOOKS
    ADMING --> STAGES

    DOMAIN --> UI
    DOMAIN --> STAGES
    LAYOUT --> AUTHC
    LAYOUT --> HOOKS
    AUTHC --> HOOKS
    AUTHC --> TOKEN

    HOOKS --> CLIENT
    HOOKS --> TOKEN
    HOOKS --> AUTHC
    STAGES --> TYPES
    CLIENT --> TOKEN
    CLIENT --> API
    QUERY -.provides context.-> HOOKS

    classDef ext fill:#fde68a,stroke:#b45309,color:#000;
    class API ext;
```

---

## 2. Data flow: auth + token lifecycle

```mermaid
sequenceDiagram
    participant UI as Login/Register page
    participant H as useAuth hooks
    participant C as apiClient (openapi-fetch)
    participant T as tokenStore
    participant P as AuthProvider
    participant API as mondshield-api

    UI->>H: useLogin().mutate(credentials)
    H->>C: POST /api/Auth/login
    C->>API: request
    API-->>C: { accessToken, refreshToken, roles }
    C-->>H: data
    H->>T: setTokens(access in memory, refresh in localStorage)
    H->>P: setQueryData(me) — seed cache synchronously
    P-->>UI: isAuthenticated flips → guarded route renders

    Note over C,API: On any 401, middleware calls<br/>/api/auth/refresh once (deduped),<br/>replays the cloned request, else redirects to /login
```

Key rules encoded in the graph:
- **Access token = memory only**, **refresh token = localStorage** (`lib/auth/tokenStore.ts`).
- `apiClient` middleware (`lib/api/generated/client.ts`) transparently handles
  `Authorization` header, single-flight refresh, request-clone replay, and global
  redirect-to-login.
- `AuthProvider` mirrors "is there a token" into React state; hooks seed the `me`
  cache on login/register to avoid a guard race.

---

## 3. Route → hook → endpoint matrix

```mermaid
graph LR
    subgraph Trader
        D[dashboard] --> useAccount
        C[compensation] --> useAccount
        C --> useCompensation
        W[withdraw] --> useAccount
        W --> useWithdrawals
        HI[history] --> useAccount
        O[onboarding] --> useAccount
    end

    subgraph Admin
        AR[admin review] --> useAdminAccounts
        AR --> useAdminCompensation
        AR --> useAdminWithdrawals
        AA["accounts/[id]"] --> useAdminAccounts
        AA --> useAdminCompensation
        AC["compensation/[id]"] --> useAdminCompensation
    end

    subgraph Auth
        LG[login] --> useAuth
        RG[register] --> useAuth
    end

    useAccount --> apiClient
    useCompensation --> apiClient
    useWithdrawals --> apiClient
    useAdminAccounts --> apiClient
    useAdminCompensation --> apiClient
    useAdminWithdrawals --> apiClient
    useAuth --> apiClient
    apiClient --> backend[(mondshield-api)]
```

---

## 4. Module dependency notes

| Module | Depends on | Role |
| --- | --- | --- |
| `app/layout.tsx` | `QueryProvider`, `AuthProvider`, `ToastProvider` | Root provider stack + fonts |
| `components/auth/*` | `useAuth` hooks, `tokenStore` | Auth context + `RequireAuth`/`RequireAdmin` guards |
| `components/domain/*` | `ui/*`, `stageConfig`, `format`, generated `schema` | Product-specific presentational widgets |
| `components/ui/*` | (leaf) `format` only | Design-system primitives, no data deps |
| `lib/api/hooks/*` | `apiClient`, `tokenStore`, `AuthProvider` | react-query wrappers around endpoints |
| `lib/api/generated/client.ts` | `tokenStore`, `schema.d.ts` | Hand-written typed fetch + auth middleware |
| `lib/stages/stageConfig.ts` | `domainTypes` | **Display-only** mirror of backend stage catalog |
| `lib/calc/previewOnly.ts` | (leaf) | **Preview-only** math; authoritative numbers come from API |

### Architectural invariants (from README / CLAUDE.md)
- **Server-provided values only** — the frontend never trusts its own money/stage
  math; `calc/previewOnly.ts` and `stages/stageConfig.ts` are display mirrors,
  overwritten by the API response after every POST.
- **English-only, LTR-only** — no i18n/RTL, physical CSS utilities throughout.
- `schema.d.ts` is generated (`npm run generate:api`); `client.ts` is hand-written.

---

## 5. Cross-cutting leaf utilities

```mermaid
graph TD
    format["lib/format.ts<br/>fmtMoney / fmtDate / decimalFade"]
    domainTypes["lib/api/domainTypes.ts<br/>StageLevel, AccountStatus, ..."]

    format --> ui["ui/KpiCard, ..."]
    format --> domain["domain/*"]
    format --> layoutC["layout/TopBar"]
    domainTypes --> stagesN["stages/stageConfig"]
    domainTypes --> domain
    domainTypes --> pages["trader + admin pages"]
```
