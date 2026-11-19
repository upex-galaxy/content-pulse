# Content Pulse: architecture specification (SRS, lite)

> Phase 3 of `/project-foundation`. Inputs: `.context/PRD/*.md`, `functional-specs.md`, `non-functional-specs.md`, `DESIGN.md`, the `stack:` block of `.agents/project.yaml` and the owner spec `.context/jitso-e2e/e2e-design.md` §1 and §2. Decisions that pass the three-gate test are recorded as ADRs (§7).

## 1. System architecture

A single Next.js application that runs entirely on the local machine. The server only serves the app's own pages and assets; all data is generated in the browser. There is no database, no API, no authentication and no external service.

```mermaid
flowchart LR
  user([Sam, solo content operator])
  subgraph localhost["localhost:3000"]
    server["Next.js server<br/>(dev or production build)<br/>serves pages and static assets only"]
  end
  subgraph browser["Browser"]
    app["App routes and layout<br/>(L4 app)"]
    features["Features: overview, platforms, posts,<br/>calendar, audience, alerts, compare, settings, shell<br/>(L3 features)"]
    engine["Mock data engine<br/>seeded PRNG, selectors, alert evaluation<br/>(L2 adapters/mock-data)"]
    storage["Storage wrapper<br/>(L1 platform/storage)"]
    platform["Platform: UI kit, CSV, formatting, URL filter parsing<br/>(L1 platform)"]
    ls[("localStorage<br/>content-pulse:*")]
    url[("URL search params<br/>range, platforms")]
  end
  user --> app
  server -- HTML, JS, CSS --> app
  app --> features
  features --> engine
  features --> storage
  features --> platform
  storage --> ls
  app <--> url
```

No arrow leaves `localhost` (`ADR-0028`).

## 2. Data model

The model is the mock data engine's output, not a database schema. It lives in `src/adapters/mock-data/` and is pure TypeScript (`ADR-0001`).

```mermaid
erDiagram
  PLATFORM ||--|| ACCOUNT : has
  ACCOUNT ||--o{ POST : publishes
  POST ||--|| POST_TOTALS : "lifetime totals"
  POST ||..|| POST_CURVE : "derived on demand"
  PLATFORM ||--o{ ACCOUNT_DAILY : "365 days"
  PLATFORM ||--|| AUDIENCE_SNAPSHOT : has
  ALERT_RULE ||--o{ ALERT : "evaluates into"
  POST |o--o{ ALERT : "may reference"

  PLATFORM { string id "youtube|instagram|facebook|tiktok|linkedin" }
  ACCOUNT { string id string platform string handle string displayName string avatarSvg }
  POST { string id string platform string accountId string title string format string status date publishedAt date scheduledAt int durationSec string[] tags string campaign }
  POST_TOTALS { int impressions int reach int views int likes int comments int shares int saves int clicks int watchTimeSec float completionRate int followersGained }
  POST_CURVE { int day "1..30" int value }
  ACCOUNT_DAILY { string platform date day int followers int followersGained int profileVisits int reach int impressions }
  AUDIENCE_SNAPSHOT { string platform map ageBuckets map gender list topCountries list topCities map devices matrix activeHours "7 x 24" }
  ALERT_RULE { string id string metric string platform "or all" string condition float threshold int windowDays bool enabled }
  ALERT { string id "ruleId:date" string ruleId date triggeredAt string severity string message string postId bool read }
```

`Settings` is a standalone object (the fields of the settings page plus a schema version), stored by the storage wrapper, not generated.

### 2.1 Volumes

About 2,000 posts over 365 days; 1,825 `AccountDaily` rows (5 platforms by 365 days); five audience snapshots. Post curves (30 values per post) are computed from the totals when a view asks for them and never stored, so no route ships a large JSON file.

### 2.2 Derived metrics

| Metric | Definition |
|---|---|
| engagements | likes + comments + shares + saves |
| engagement rate | engagements / impressions |
| CTR | clicks / impressions |
| watch hours | watchTimeSec / 3600 |
| average view duration (average watch time) | watchTimeSec / views |
| Shorts against long-form (YouTube) | views split by format `short` against `video` |
| Reels plays (Instagram) | views of format `reel` |
| story exits (Instagram) | views of format `story` times (1 - completionRate) |
| reactions (Facebook) | likes on Facebook posts |
| link clicks (Facebook) | clicks on Facebook posts |
| page likes (Facebook), subscribers (YouTube) | `AccountDaily.followers` of that platform |
| follower industry and seniority (LinkedIn) | two extra distributions in the LinkedIn audience snapshot |

## 3. Tech stack justification

Values follow the `stack:` block of `.agents/project.yaml`; that block is the source of truth.

- **Framework: Next.js App Router, TypeScript**
  - ✅ File routes map one-to-one to the owner spec's route table; `/platforms/[platform]` prerenders its five static params.
  - ✅ A production build prints the First Load JS table the budget is measured on (NFR-P1, NFR-P2).
  - ❌ Trade-off: a server framework for an app with no server data; the server is only a static host here, and client components carry the interactivity.
- **Styling: Tailwind (v3) plus shadcn components, lucide icons**
  - ✅ Tokens from `DESIGN.md` map to the Tailwind theme; shadcn primitives are local source, not a runtime dependency on a host.
  - ✅ lucide icons are local SVG components.
  - ❌ Trade-off: shadcn components are copied into the repo and must be kept consistent by hand.
- **Fonts: the system stacks of `DESIGN.md`**
  - ✅ Zero font requests, no layout shift from font swap.
  - ❌ Trade-off: the type renders slightly differently per OS.
- **Runtime and package manager: bun**
  - ✅ One package manager for install, scripts and the test runner candidates.
  - ❌ Trade-off: some tools assume npm; workers use `bun` only.
- **Charts and table virtualization: decided in round 2 by the conductor**
  - The chart library (and a virtualization library, if the table needs one) is chosen in the bootstrap brief against NFR-P1 and NFR-P2. It must render locally with no remote asset. Until then this document names no library.
- **Database, API, hosting, CI: none** (`stack.database.engine: none`, `hosting: none`, `ci: none`). There is no `api-contracts.yaml`: the app exposes no API.

## 4. Data flow

Typical flow, "change the range on the overview":

1. Sam picks the 30-day preset in the filter bar.
2. The shell writes `range=30d` to the URL search params (no full reload).
3. The page reads the filter from the URL through the platform layer's filter parser (invalid values fall back to settings defaults, `ADR-0026`).
4. The overview feature calls the engine's selectors with the range and platforms; the dataset was generated once at first load and is memoized.
5. Selectors return KPI totals, deltas, daily series, top posts, shares and alerts (alert rules come from the storage wrapper, defaults when none are stored).
6. Widgets render from those values; formatting goes through the platform formatter with the user's number settings.

Persisted change, "save an alert rule": the alerts feature validates the form, writes the rule list through the storage wrapper (versioned object), and re-runs alert evaluation; the overview's latest-alerts list sees the same result on its next render.

## 5. Code architecture

GUARD is the product architecture: four layers with one direction, one door per feature, a generated registry. The rules are in `.agents/skills/agentic-dev-core/references/guard-architecture.md` (decision: `ADR-0023`); this section only places Content Pulse in it.

| Layer | Content Pulse content |
|---|---|
| L4 app (`src/app/`) | the routes of the owner spec's route table, the root layout with the no-flash theme script, the not-found page |
| L3 features (`src/features/<name>/`) | `shell` (sidebar, filter bar, theme toggle), `overview`, `platforms`, `posts` (table and detail), `calendar`, `audience`, `alerts`, `compare`, `settings` |
| L2 adapters (`src/adapters/`) | `mock-data` (dataset generation, selectors, metric catalog, alert evaluation), `storage` (namespaced, versioned local storage) |
| L1 platform (`src/platform/`) | the shared UI kit (shadcn primitives and the CP-3 components), CSV serialization, number and date formatting, URL filter parsing |

The shared UI kit sits below the features so no feature owns a shared primitive (design-system D9). Its exact folder (for example shadcn's default `components/ui` mapped to the platform layer through `settings.guard.layers`) is fixed by the round 2 bootstrap plan; it stays outside every feature folder either way.

## 6. Security architecture

- **Auth flow:** none. There is one local user and no account.
- **Authorization:** none.
- **Data protection:** all data is either generated (mock) or the user's own preferences in local storage; nothing is transmitted. Inputs from the URL and from storage are parsed defensively (NFR-S4); CSV export neutralizes formula injection (NFR-S5).

## 7. Architecture decisions (ADRs)

| ADR | Decision | Status |
|---|---|---|
| `.context/ADR/ADR-0001-client-side-deterministic-mock-data.md` | All data comes from a seeded, client-side mock data engine with a fixed reference date; no database, API or real platform data | Accepted |
| `.context/ADR/ADR-0026-global-filter-in-url-search-params.md` | The global filter (range, platforms) lives in the URL search params, defaults from settings, invalid values normalized | Accepted |
| `.context/ADR/ADR-0027-versioned-namespaced-local-storage.md` | Local data goes through one namespaced, schema-versioned storage wrapper; migrate or reset; reset clears the namespace | Accepted |
| `.context/ADR/ADR-0028-no-request-leaves-localhost.md` | No runtime request leaves the local host: system fonts, local SVG, no third-party service | Accepted |
