# Content Pulse: domain glossary

> Phase 4 Step 6 of `/project-foundation`. Seeded from the PRD (`.context/PRD/`), the SRS (`.context/SRS/`), the product ADRs and the owner spec (`.context/jitso-e2e/e2e-design.md` §1). The business maps (Steps 1 to 3) were not generated for this run, so §3 points to the SRS data model instead. Hand-maintained and append-only from here on (§5).

## 0. Read first: reach, impressions and views are three different counts

- **Impressions** count every time content was displayed, repeats included.
- **Reach** counts the distinct accounts that saw it at least once, so reach is at most impressions.
- **Views** count plays or opens of the content (a video play, a story open), which a display alone does not produce.

A sentence that says "views" when it means impressions, or "reach" when it means impressions, changes every number on the page. Use the exact term.

## 1. Core acronyms

| Term | Expansion | Definition |
|---|---|---|
| KPI | key performance indicator | One of the six headline numbers on the overview (followers, reach, impressions, engagement rate, views, posts published). |
| CTR | click-through rate | Clicks divided by impressions. |
| CSV | comma-separated values | The export format of every table, written per RFC 4180. |
| RFC 4180 | IETF CSV specification | Quoting rules for CSV: CRLF line ends, fields with a comma, quote or newline are quoted, quotes doubled. |
| PRNG | pseudo-random number generator | The seeded generator (mulberry32 or equal) that makes the mock data deterministic. |
| AA | WCAG 2.2 level AA | The accessibility level every page meets in both themes. |
| CLS | cumulative layout shift | Lighthouse measure of layout movement; budget 0.05 or less. |
| GUARD | Guarded Unidirectional Agent-Ready Development | The code architecture: app, features, adapters, platform layers with one import direction. |

## 2. Methodology terms

| Term | Definition |
|---|---|
| Story key | `CP-<n>`, the key of a backlog story. Stories are local files under `.context/backlog/`; there is no issue tracker (`tracker: none`). |
| Epic key | `EPIC-CP-E<n>`, a local grouping of stories in `.context/PRD/mvp-scope.md`. |
| Module | The unit of ownership a worker builds (for example `overview`, `posts`); usually one feature folder `src/features/<module>/`. |
| Round | One batch of fleet workers launched together by the conductor. |
| Execution sprint | A layer of the dependency sort in `.context/dev-roadmap.md` §4: stories with no unresolved hard edge between them. |
| Spec-only divergence | A screen built from its written spec and the `DESIGN.md` tokens with no mockup, ratified for this run as D-RUN-1 in `DESIGN.md`. |
| Live-UI-first | The built UI plus the `DESIGN.md` tokens are the fidelity reference; later stories reuse what exists. |
| INVEST | Independent, Negotiable, Valuable, Estimable, Small, Testable: the quality check each story file records. |

## 3. Product entities and terms

Data entities are defined in `.context/SRS/architecture-specs.md` §2; the short forms below are the words to use.

| Term | Definition |
|---|---|
| Operator | The one person using Content Pulse (persona Sam). |
| Platform | One of `youtube`, `instagram`, `facebook`, `tiktok`, `linkedin`. |
| Account | The operator's presence on one platform (handle, display name, generated avatar). |
| Post | One piece of content on one platform, with a format and a status. |
| Format | `video`, `short`, `reel`, `carousel`, `image`, `text`, `story`, `live`. |
| Status | `published`, `scheduled` or `draft`. Only published posts have metrics. |
| Post totals | A post's lifetime metrics. |
| Post curve | A post's daily values for its first 30 days, derived from its totals on demand. |
| Account daily | One platform's account metrics for one day (followers, followers gained, profile visits, reach, impressions). |
| Audience snapshot | One platform's audience at the reference date: age, gender, countries, cities, devices, active hours. |
| Active-hours heatmap | A 7-by-24 grid of audience activity by weekday and hour. |
| Followers | Accounts following the operator on a platform; called subscribers on YouTube and page likes on Facebook only in those platforms' own views. |
| Followers gained | Net new followers in a period. |
| Engagements | Likes + comments + shares + saves. |
| Engagement rate | Engagements divided by impressions. |
| Watch time, watch hours | Total seconds watched; watch hours is that total divided by 3,600. |
| Average view duration | Watch time divided by views (TikTok's view calls it average watch time). |
| Completion rate | Share of views that reached the end of a video. |
| Mock data engine | The client-side generator of all product data (`ADR-0001`). |
| Seed | The fixed number the engine's PRNG starts from. |
| Reference date | The fixed date the engine treats as "today". |
| Dataset window | The 365 days of metrics ending on the reference date. |
| Range | The active date range: a preset (`7d`, `30d`, `90d`, `365d`) or a custom `from`/`to`. |
| Previous window | The equal-length window right before the range, used for deltas. |
| Delta | Change of a value against the previous window, in percent; "no comparison" when no previous window exists. |
| Filter bar | The bar holding the range control and the platform multi-select; its state lives in the URL (`ADR-0026`). |
| Platform selection | The platforms chosen in the filter bar; at least one. |
| Enabled platforms | The platforms the settings allow; the platform selection is a subset of them. |
| KPI tile | A card with a label, a value, a delta and a sparkline. |
| Sparkline | A small line of a KPI's daily values over the range. |
| Platform share | Each platform's share of the picked metric over the range (the overview donut). |
| Top posts | The five posts published in range with the most engagements. |
| Account median | The median of a metric over the same account's published posts, used on the post detail. |
| Metric catalog | The list of metrics a chart or a rule can use, with labels and units. |
| Metric picker | The control that chooses a metric from the catalog (overview chart, compare). |
| Series | One line in a chart; the compare page shows 2 to 4. |
| Alert rule | A user condition: metric, platform or all, `above`, `below` or `change %`, threshold, window in days, enabled. |
| Alert | One firing of a rule on one day, with a severity, a message, a read state and sometimes a post. |
| Severity | `low`, `medium` or `high`, from how far the value passed the threshold. |
| Read state | Whether the operator has read an alert; persisted locally. |
| Settings | The operator's preferences (theme, default range, enabled platforms, number format, week start, compact numbers, alert defaults), stored with a schema version. |
| Local data | Everything stored in the browser under the `content-pulse:` namespace: settings, alert rules, read state (`ADR-0027`). |
| Drawer | A side panel; the calendar opens a post's summary in one. |

## 4. Anti-glossary

| Avoid | Use instead | Why |
|---|---|---|
| user, customer, client (for the person using the app) | operator | There is one person; "user" collides with platform audiences. |
| channel | platform | "Channel" is a YouTube concept and a marketing term; it blurs the five-platform model. |
| video (for any post) | post | Most formats are not videos. |
| engagement (alone) | engagements (a count) or engagement rate (a ratio) | The bare word hides which one is meant. |
| subscribers, page likes (outside the YouTube or Facebook view) | followers | One cross-platform term; the platform terms stay in their own views. |
| views (meaning impressions) | impressions or reach | See §0. |
| live data, real-time, synced | mock data | No real or live data exists in the MVP. |
| today (in specs and tests) | reference date | The app's "today" is a fixed date, not the clock. |
| notification | alert | Alerts stay inside the app; nothing is pushed or emailed. |
| dashboard (for one page) | the page name (overview, posts, calendar...) | "Dashboard" names the whole product loosely. |
| campaign (for a tag) | tag or campaign, each in its own sense | A post has many tags and at most one campaign. |

## 5. Change protocol

- Update this glossary first, in the same change that introduces or renames a term.
- When this glossary and another document disagree, this glossary wins and the other document is fixed.
- Story files, docs, UI copy and code identifiers use these terms.
- Append-only: a retired term moves to §4 with its replacement; nothing is deleted.
- Proposed terms (inferred, not settled by the PRD or SRS) go to the change's report, not here.
