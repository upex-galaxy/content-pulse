# Content Pulse: MVP scope

> Phase 2 of `/project-foundation`. The scope is the owner spec, `.context/jitso-e2e/e2e-design.md` §1, written down as epics and user stories. Each user story maps to one backlog story under `.context/backlog/` (key `CP-<n>`); the backlog file carries the full Gherkin acceptance criteria. Persona: Sam, the solo content operator (`user-personas.md`).

## 1. In scope (must have)

Epic keys are local (`EPIC-CP-E<n>`); there is no issue tracker (`tracker: none`).

### EPIC-CP-E1: Workspace foundation

The frame every page lives in: shell, theme, global filter, data, shared parts, and the cross-app quality bar.

- **US 1.1 (CP-1):** As Sam, I want a sidebar, a global filter bar (date range and platforms) kept in the address bar, and a light, dark or system theme with no flash on load, so that every page shares one frame and I can share a view as a link.
- **US 1.2 (CP-2):** As Sam, I want every page to show the same deterministic data on every load, so that numbers are stable and comparable between visits and tests.
- **US 1.3 (CP-3):** As Sam, I want consistent tiles, charts, tables, drawers, empty and error states, CSV export on every table and settings that persist on my device, so that every page behaves the same way.
- **US 1.4 (CP-13):** As Sam, I want a helpful not-found page, full keyboard access with visible focus, readable contrast in both themes, and no request ever leaving my device, so that the product is accessible and private.

### EPIC-CP-E2: Performance monitoring

- **US 2.1 (CP-4):** As Sam, I want an overview with KPI tiles, deltas, sparklines, reach over time by platform, top 5 posts, platform share and the latest 5 alerts, so that I see in one screen how everything is doing.
- **US 2.2 (CP-5):** As Sam, I want one view per platform with that platform's own metrics, so that I can read each platform in its own terms.
- **US 2.3 (CP-11):** As Sam, I want to compare 2 to 4 series side by side (platform against platform, or a period against the previous one), so that I can see which platform or period did better.

### EPIC-CP-E3: Content performance

- **US 3.1 (CP-6):** As Sam, I want a table of every post in range with sort, column filters, text search, column visibility, pagination or virtualization and CSV export, so that I can find what worked.
- **US 3.2 (CP-7):** As Sam, I want a post detail page with lifetime metrics, the daily curve of the first 30 days, a comparison with the account median, tags and campaign, so that I understand one post's performance.

### EPIC-CP-E4: Content planning

- **US 4.1 (CP-8):** As Sam, I want a content calendar with month, week and agenda views of published, scheduled and draft posts, colored by platform and filterable by platform and status, so that I see my plan next to my results.

### EPIC-CP-E5: Audience insights

- **US 5.1 (CP-9):** As Sam, I want follower growth, age and gender split, top countries and cities, device split and an active-hours heatmap, so that I know who my audience is and when it is active.

### EPIC-CP-E6: Alerts

- **US 6.1 (CP-10):** As Sam, I want an alert feed with read state and severity, and a rules editor (metric, platform or all, condition, threshold, window, enabled) that persists on my device, so that notable changes come to me.

### EPIC-CP-E7: Preferences and local data

- **US 7.1 (CP-12):** As Sam, I want to set the theme, default date range, enabled platforms, number format, week start, compact numbers and alert defaults, export my settings as JSON and reset all local data, so that the product works my way and I can start over.

## 2. Out of scope (v2 and later)

- Real platform data: no connection to any platform account or API. Every number is mock data.
- Content creation, scheduling or publishing actions (the "orchestrator and automator" part of the product vision). The calendar shows the plan; it does not edit it.
- Accounts, login, multiple users, teams, roles or sharing beyond copying a link.
- Any server, database, sync between devices or cloud backup.
- Third-party services: analytics, error tracking, remote fonts, remote images, CDNs.
- Importing settings (only export is in scope), editing posts, notifications outside the app (email, push).
- Native mobile apps. The web app stays usable at narrow widths but is designed desktop first.

## 3. Success criteria

The MVP is done when the owner spec's definition of done holds (§1.6), restated here:

1. Every page of the route table exists and renders mock data in light and dark themes.
2. Lint, types, unit tests and the production build are green on the final local `main`.
3. The performance budget holds (`executive-summary.md`, K2 to K4), or each miss is written down with its measured value.
4. Settings, alert rules and alert read state survive a reload; reset clears them.
5. CSV export of every table produces RFC 4180 output, covered by unit tests.
6. Keyboard navigation reaches every control, focus is visible, contrast is WCAG AA in both themes.
7. No runtime request leaves the local host.
8. `README.md` says how to run it in development and production on port 3000.

## 4. Story map

| Epic | Stories |
|---|---|
| EPIC-CP-E1 Workspace foundation | CP-1, CP-2, CP-3, CP-13 |
| EPIC-CP-E2 Performance monitoring | CP-4, CP-5, CP-11 |
| EPIC-CP-E3 Content performance | CP-6, CP-7 |
| EPIC-CP-E4 Content planning | CP-8 |
| EPIC-CP-E5 Audience insights | CP-9 |
| EPIC-CP-E6 Alerts | CP-10 |
| EPIC-CP-E7 Preferences and local data | CP-12 |
