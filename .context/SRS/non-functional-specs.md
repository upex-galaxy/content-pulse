# Content Pulse: non-functional requirements (SRS, lite)

> Phase 3 of `/project-foundation`. Budgets come from the owner spec, `.context/jitso-e2e/e2e-design.md` §1.4 to §1.6. Stack: `architecture-specs.md` §3. Script names are read from `package.json` at run time, never quoted from here (Critical Rule #10).

## 1. Performance

Measured on the production build served on `http://localhost:3000`.

| ID | Metric | Budget | Evidence |
|---|---|---|---|
| NFR-P1 | First Load JS per route | at most 200 KB gzip | the route table of the production build |
| NFR-P2 | Shared First Load chunk | at most 110 KB gzip | same table |
| NFR-P3 | Lighthouse desktop Performance on `/`, `/posts`, `/calendar` | 90 or more | Lighthouse against the production server when Chrome is present, else "not measured" with the build table as evidence |
| NFR-P4 | Cumulative Layout Shift | 0.05 or less | Lighthouse, or a browser check with the theme script in place |
| NFR-P5 | Filter or sort of the posts table | under 100 ms for 2,000 rows | a benchmark script over the pure selectors, reported in the QA report (not a unit-test gate) |
| NFR-P6 | Mock data generation at first load | under 50 ms | the same benchmark script |

Design consequences: post curves are derived on demand; no route ships a large JSON payload; widgets reserve their final size while they compute so nothing shifts.

## 2. Security and privacy

| ID | Requirement |
|---|---|
| NFR-S1 | No runtime request to any host but the local one (`ADR-0028`). Verified by a browser network log per route and a source scan. |
| NFR-S2 | No accounts, no authentication, no secrets: the app reads no environment secret and stores no credential. |
| NFR-S3 | Local data stays in the browser's local storage under one namespace (`ADR-0027`); reset removes all of it. |
| NFR-S4 | Untrusted text (stored JSON, URL params) is parsed defensively: invalid input falls back to defaults, never to an error page, and is never injected as HTML. |
| NFR-S5 | CSV export neutralizes formula injection: a text cell starting with `=`, `+`, `-` or `@` is prefixed with `'` (FR-008). |

## 3. Scalability

Single user, single device, fixed dataset size (about 2,000 posts, 1,825 account-daily rows). Scalability means the dataset size above stays within the budgets of §1; no server-side scaling exists.

## 4. Accessibility

| ID | Requirement |
|---|---|
| NFR-A1 | WCAG 2.2 level AA in light and dark themes. |
| NFR-A2 | Every control is reachable and operable by keyboard; focus is always visible (`DESIGN.md`, `focus-ring`). |
| NFR-A3 | Text contrast at least 4.5:1, data marks and component outlines at least 3:1 (measured pairs in `DESIGN.md` §Colors). |
| NFR-A4 | Color is never the only cue: platforms carry their name, statuses an icon and a word. |
| NFR-A5 | Charts and the heatmap have a text alternative; sortable headers expose `aria-sort`; drawers and modals manage focus. |
| NFR-A6 | Lighthouse Accessibility 95 or more and Best Practices 95 or more on `/`, `/posts`, `/calendar`. |
| NFR-A7 | `prefers-reduced-motion` disables non-essential animation. |

## 5. Browser support

- Desktop: the last two versions of Chrome, Firefox, Safari and Edge.
- Narrow viewports (from 360px wide): usable, with the sidebar off-canvas; desktop is the design target.

## 6. Reliability

| ID | Requirement |
|---|---|
| NFR-R1 | Deterministic data: every load and every test sees the same dataset (`ADR-0001`). |
| NFR-R2 | A corrupt, outdated or missing stored object never breaks a page: it is migrated or replaced by defaults (`ADR-0027`). |
| NFR-R3 | When local storage is unavailable the app runs on in-memory defaults and tells the user once. |
| NFR-R4 | Every widget has loading, empty and error states. |

## 7. Maintainability

| ID | Requirement |
|---|---|
| NFR-M1 | TypeScript in strict mode; lint, types, unit tests and build green before every merge (owner spec §1.5). |
| NFR-M2 | GUARD layering (`architecture-specs.md` §5), enforced by lint and the guard manifest check. |
| NFR-M3 | Unit tests cover the engine selectors, alert evaluation, CSV serialization, storage migration and URL filter parsing. |
| NFR-M4 | No comments in code by default (Critical Rule #18); explanations live in docs. |
| NFR-M5 | `README.md` documents install, development and production runs on port 3000. |
