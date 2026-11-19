# Content Pulse: functional requirements (SRS, lite)

> Phase 3 of `/project-foundation`. Each FR traces to a PRD user story (`.context/PRD/mvp-scope.md`) and a backlog story (`.context/backlog/CP-<n>-<slug>.md`), which holds the Gherkin acceptance criteria. Terms follow `.context/business/domain-glossary.md`. There is no server and no API: every FR runs in the browser over the mock data engine.

## Shared definitions

- **Reference date:** a fixed calendar date set once in the mock data engine and never read from the clock. It plays the role of "today" for every preset, delta and calendar default.
- **Dataset window:** metrics exist for the 365 days ending on the reference date. Scheduled and draft posts are dated in the 30 days after it.
- **Range:** a preset (`7d`, `30d`, `90d`, `365d`, each ending on the reference date) or a custom `from`/`to` pair. The **previous window** is the equal-length window right before the range; it exists only when it lies fully inside the dataset window.
- **Delta:** `(current - previous) / previous`, as a percent with one decimal. With no previous window, or a previous value of 0, the delta is "no comparison".
- **Engagements:** likes + comments + shares + saves. **Engagement rate:** engagements / impressions.

## EPIC-CP-E1: Workspace foundation

**FR-001: The app must give every page one frame with sidebar navigation.**
- Related to: EPIC-CP-E1, US 1.1 (CP-1)
- Input: the current route.
- Processing: render a sidebar with Overview, the five platform views, Posts, Calendar, Audience, Alerts, Compare and Settings; mark the active entry; every route of the owner spec's route table exists from the first build (stub content is allowed until its story lands).
- Output: the frame around every page, the 404 page included.
- Validations: links carry the current filter search params, so navigation keeps the filter.

**FR-002: The app must keep a global filter (range and platforms) in the URL search params.**
- Related to: EPIC-CP-E1, US 1.1 (CP-1)
- Input: `range` (`7d` | `30d` | `90d` | `365d` | `custom`), `from` and `to` (`YYYY-MM-DD`, only with `custom`), `platforms` (comma-separated subset of the enabled platforms).
- Processing: absent params take the settings defaults (default range, enabled platforms); invalid values fall back to the defaults and the URL is rewritten with valid values; a custom range is clamped to the dataset window with a visible notice; at least one platform stays selected.
- Output: the active filter, readable by every page; a copied URL reproduces the view.
- Validations: the filter bar shows range and platforms on `/`, `/posts`, `/audience`, `/compare`; range only on `/platforms/[platform]`; platforms only on `/calendar`; no filter bar on `/posts/[id]`, `/alerts`, `/settings` and the 404 page.

**FR-003: The app must apply a light, dark or system theme with no flash on load.**
- Related to: EPIC-CP-E1, US 1.1 (CP-1)
- Input: the theme setting (`light` | `dark` | `system`), the OS color-scheme preference.
- Processing: resolve the theme before first paint from local storage; a toggle in the frame switches it and saves it to settings; `system` follows OS changes live.
- Output: the `DESIGN.md` light or dark token set applied to the whole page.
- Validations: no frame of the wrong theme on load or reload; CLS 0.05 or less.

**FR-004: The mock data engine must generate one deterministic dataset.**
- Related to: EPIC-CP-E1, US 1.2 (CP-2)
- Input: one fixed seed, the reference date.
- Processing: a seeded PRNG (mulberry32 or equal) generates five platforms, their accounts (generated SVG avatars), about 2,000 posts over the dataset window with lifetime totals, 1,825 account-daily rows (5 platforms by 365 days) and one audience snapshot per platform.
- Output: the entities of `architecture-specs.md` §2, identical on every load and every test.
- Validations: generation under 50 ms; no network; post curves are derived on demand, never stored.

**FR-005: The engine must expose pure selectors over the dataset.**
- Related to: EPIC-CP-E1, US 1.2 (CP-2)
- Input: a range, a platform selection, a metric id.
- Processing: filter by range and platforms; aggregate totals and daily series for the metric catalog (followers, followers gained, profile visits, reach, impressions, views, engagements, engagement rate, posts published, clicks, CTR, watch time, completion rate); derive the post curve (30 daily values from the totals with a decay curve); derive platform-specific metrics (`architecture-specs.md` §2.2).
- Output: plain values ready for widgets; the metric catalog with labels and units.
- Validations: filtering or sorting 2,000 posts under 100 ms; selectors are pure (same input, same output).

**FR-006: The engine must evaluate alert rules into alerts.**
- Related to: EPIC-CP-E1, US 1.2 (CP-2); consumed by CP-4 and CP-10
- Input: the alert rules (stored, or the default rule set when none are stored), the dataset.
- Processing: for each enabled rule, slide its window over the dataset day by day; an alert fires on the day the condition turns true (`above` or `below` the threshold on the window aggregate, or `change %` of the window against the window before it). Severity follows how far the value passes the threshold: under 10 % low, 10 to 30 % medium, over 30 % high. A rule on a post-level metric links the post that contributed most that day.
- Output: alerts with id, rule id, triggered date, severity, message and, when it applies, post id. Alert ids are stable (`<ruleId>:<date>`) so read state survives re-evaluation.
- Validations: disabled rules produce no alerts; deleting a rule removes its alerts.

**FR-007: The app must provide a shared UI kit.**
- Related to: EPIC-CP-E1, US 1.3 (CP-3)
- Input: data and labels from features.
- Processing: KPI tile, chart wrapper (legend, tooltip, text alternative), data table (sort, column filters, text search, column visibility, pagination or virtualization), drawer, modal, empty state, error state, skeleton, platform chip, severity badge, metric picker over the metric catalog.
- Output: components that use only `DESIGN.md` tokens.
- Validations: every component works by keyboard and meets AA in both themes.

**FR-008: Every table must export its current view to CSV.**
- Related to: EPIC-CP-E1, US 1.3 (CP-3); used by CP-6 and every other table
- Input: the rows, order and visible columns on screen.
- Processing: serialize per RFC 4180 (CRLF line ends; a field with a comma, quote, CR or LF is quoted; quotes doubled); a text cell that starts with `=`, `+`, `-` or `@` is prefixed with `'`; numbers are written raw (no locale formatting).
- Output: a downloaded file named `content-pulse-<view>-<from>-<to>.csv`, UTF-8.
- Validations: unit tests cover quotes, commas, newlines, empty values and the formula prefix.

**FR-009: The app must persist local data through one versioned storage wrapper.**
- Related to: EPIC-CP-E1, US 1.3 (CP-3); used by CP-1, CP-8, CP-10, CP-12
- Input: settings, alert rules, alert read state.
- Processing: every key lives under one namespace (`content-pulse:`); each stored object carries a schema version; an older version is migrated, and an unreadable or unknown one is replaced by defaults; when storage is unavailable the app runs on in-memory defaults and says so once.
- Output: typed load, save and clear-all functions; the `Settings` defaults.
- Validations: corrupt JSON never crashes a page.

**FR-010: Numbers must render through one formatter that honors settings.**
- Related to: EPIC-CP-E1, US 1.3 (CP-3)
- Input: a value, its unit (count, percent, duration, hours), the number-format and compact-numbers settings.
- Processing: locale formatting (`en-US`, `de-DE` or `fr-FR` style), compact notation when enabled (`1.2K`), durations as `m:ss` or `h:mm:ss`.
- Output: display strings; exports keep raw values (FR-008).

**FR-023: Unknown routes must show a not-found page with a way back.**
- Related to: EPIC-CP-E1, US 1.4 (CP-13)
- Input: any path outside the route table, an unknown platform, an unknown post id.
- Processing: render the not-found page inside the frame.
- Output: a title, one sentence, a link to the Overview and, for an unknown post, a link to the posts table.

**FR-024: Every page must be fully usable by keyboard and meet WCAG AA in both themes.**
- Related to: EPIC-CP-E1, US 1.4 (CP-13)
- Processing: a skip link, landmarks (navigation, header, main), visible focus on every control, focus management in drawers and modals, text alternatives for charts and the heatmap, reduced motion honored.
- Validations: Lighthouse Accessibility 95 or more on `/`, `/posts`, `/calendar`.

**FR-025: No runtime request may leave the local host.**
- Related to: EPIC-CP-E1, US 1.4 (CP-13)
- Processing: system fonts only, local SVG only, no analytics, no remote URL in source.
- Validations: a browser network log per route shows only the local host; a source scan finds no remote URL, no `next/font/google` and no remote image.

## EPIC-CP-E2: Performance monitoring

**FR-011: The overview must show six KPI tiles for the active filter.**
- Related to: EPIC-CP-E2, US 2.1 (CP-4)
- Input: the global filter.
- Processing: followers (sum at the last day of the range), reach and impressions (sums of account-daily rows), engagement rate, views and posts published (over posts published in range); each with a delta against the previous window and a daily sparkline.
- Output: six tiles; each delta names its comparison window.

**FR-012: The overview must show the reach chart, top posts, platform share and latest alerts.**
- Related to: EPIC-CP-E2, US 2.1 (CP-4)
- Processing: a time chart of the picked metric (default reach) split by platform; top 5 posts published in range by engagements (ties: newest first), each linking to its detail; a donut of each platform's share of the picked metric; the 5 newest alerts in range for the selected platforms, linking to `/alerts`.

**FR-013: Each platform view must show that platform's own metrics.**
- Related to: EPIC-CP-E2, US 2.2 (CP-5)
- Input: the `platform` route param (one of the five, prerendered as static params), the range.
- Processing: the overview frame (KPI tiles, time chart, top posts) for one platform, with its own metric set: YouTube watch hours, average view duration, subscribers, Shorts against long-form; Instagram reach, saves, Reels plays, story exits; Facebook reactions, shares, link clicks, page likes; TikTok completion rate, average watch time, shares; LinkedIn impressions, CTR, clicks, follower industry and seniority.
- Validations: a platform disabled in settings shows a notice with a link to settings instead of data.

**FR-020: The compare page must chart 2 to 4 series side by side.**
- Related to: EPIC-CP-E2, US 2.3 (CP-11)
- Input: `mode` (`platforms` | `periods`), the series (2 to 4 platforms in platform mode), the metric (same metric picker as the overview).
- Processing: platform mode charts one series per chosen platform over the range; period mode charts the range against its previous window for the selected platforms; a summary table gives total, daily average and delta per series.
- Output: chart plus table; mode, series and metric kept in the URL.
- Validations: a fifth series is refused; fewer than two asks for another; period mode with no previous window explains why and suggests a shorter range.

## EPIC-CP-E3: Content performance

**FR-014: The posts page must list every post in range in a data table.**
- Related to: EPIC-CP-E3, US 3.1 (CP-6)
- Input: the global filter, column filters (platform, format, campaign), a text search (title, tags, campaign), the sort, the column visibility.
- Processing: rows are posts dated in range for the selected platforms. Every range ends on or before the reference date, so the rows are published posts; scheduled and draft posts appear on the calendar (FR-016) and in the post detail. Default sort newest first; pagination (50 rows) or row virtualization.
- Output: the table, a row count, CSV export of the current view (FR-008); each title links to the post detail.
- Validations: filter or sort under 100 ms for 2,000 rows.

**FR-015: The post detail page must explain one post.**
- Related to: EPIC-CP-E3, US 3.2 (CP-7)
- Input: the `id` route param.
- Processing: lifetime totals; the daily curve of the first 30 days (truncated at the reference date for recent posts); each metric against the median of the same account's published posts; tags, campaign, platform, format, date, duration.
- Output: the detail page; a scheduled or draft post shows its plan and says it has no metrics yet; an unknown id shows the not-found page (FR-023).

## EPIC-CP-E4: Content planning

**FR-016: The calendar must show posts in month, week and agenda views.**
- Related to: EPIC-CP-E4, US 4.1 (CP-8)
- Input: `view` (`month` | `week` | `agenda`), `date` (any day of the visible period), the platform selection, a status filter (published, scheduled, draft).
- Processing: weeks start on the week-start setting; default view month at the reference date; previous, next and back-to-reference-date controls; chips colored by platform, each with its platform name and title; a month cell with too many chips shows "+N more"; activating a chip opens the post detail drawer (summary plus a link to `/posts/<id>`).
- Output: the calendar; view and date kept in the URL.

## EPIC-CP-E5: Audience insights

**FR-017: The audience page must describe followers and their activity.**
- Related to: EPIC-CP-E5, US 5.1 (CP-9)
- Input: the global filter.
- Processing: follower growth over the range per platform; age and gender split; top 10 countries and cities; device split; the active-hours heatmap (7 rows by 24 hours, rows in week-start order). With several platforms selected the snapshot is the follower-weighted combination.
- Output: the charts, each with a text alternative; the snapshot is labelled as taken at the reference date.

## EPIC-CP-E6: Alerts

**FR-018: The alerts page must show the alert feed with read state.**
- Related to: EPIC-CP-E6, US 6.1 (CP-10)
- Processing: alerts newest first; filters for read state (all, unread, read) and severity; mark one read or unread, mark all read; the read state persists (FR-009).
- Output: the feed with an unread count; an alert with a post links to its detail.

**FR-019: The alerts page must let the user create, edit, enable, disable and delete rules.**
- Related to: EPIC-CP-E6, US 6.1 (CP-10)
- Input: metric (from the metric catalog), platform or all, condition (`above` | `below` | `change %`), threshold (a number; a positive number for `above` and `below`), window in days (1 to 90), enabled.
- Processing: validate before saving and show each error next to its field; new rules start from the alert defaults in settings; every change re-evaluates the feed (FR-006) and persists (FR-009); deletion asks for confirmation.

## EPIC-CP-E7: Preferences and local data

**FR-021: The settings page must edit every preference and apply it at once.**
- Related to: EPIC-CP-E7, US 7.1 (CP-12)
- Input: theme, default range, enabled platforms (at least one), number format, week start (Monday or Sunday), compact numbers, alert defaults (window days, condition).
- Processing: each change is saved immediately and confirmed; dependent views follow it (filter bar options, calendar week start, number display, new-rule defaults).

**FR-022: The settings page must export settings and reset all local data.**
- Related to: EPIC-CP-E7, US 7.1 (CP-12)
- Processing: export downloads `content-pulse-settings.json` (settings with their schema version); reset asks for confirmation, then clears every key in the app namespace (settings, alert rules, alert read state) and restores the defaults.

## Traceability

| FR | Story | PRD US |
|---|---|---|
| FR-001, FR-002, FR-003 | CP-1 | 1.1 |
| FR-004, FR-005, FR-006 | CP-2 | 1.2 |
| FR-007, FR-008, FR-009, FR-010 | CP-3 | 1.3 |
| FR-011, FR-012 | CP-4 | 2.1 |
| FR-013 | CP-5 | 2.2 |
| FR-014 | CP-6 | 3.1 |
| FR-015 | CP-7 | 3.2 |
| FR-016 | CP-8 | 4.1 |
| FR-017 | CP-9 | 5.1 |
| FR-018, FR-019 | CP-10 | 6.1 |
| FR-020 | CP-11 | 2.3 |
| FR-021, FR-022 | CP-12 | 7.1 |
| FR-023, FR-024, FR-025 | CP-13 | 1.4 |
