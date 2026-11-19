# Content Pulse: user journeys

> Phase 2 of `/project-foundation`. Persona: Sam, the solo content operator (`user-personas.md`). Scope: `mvp-scope.md`. Every number Sam sees is mock data from the on-device engine.

## Journey 1: the weekly check-in (happy path)

**Persona:** Sam. **Scenario:** Monday morning; Sam wants to know how last month went across all platforms and which post carried it.

| Step | User action | System response | Pain point |
|---|---|---|---|
| 1 | Opens the app at `/`. | The overview renders in the stored theme with no flash; the filter bar shows the default range (from settings) and the enabled platforms. | A theme flash or a layout shift on load reads as broken. |
| 2 | Picks the 30-day preset. | The address bar gains the range; KPI tiles, deltas, sparklines, the chart and the donut update. | Deltas without a stated comparison window are ambiguous: the tile says "vs previous 30 days". |
| 3 | Deselects Facebook and LinkedIn in the platform filter. | Every widget recomputes for three platforms; the address bar keeps the selection. | A widget that ignores the filter would break trust in every number. |
| 4 | Clicks the first of the top 5 posts. | `/posts/<id>` opens with lifetime metrics, the 30-day curve and the comparison with the account median. | The detail must say which account median it compares against. |
| 5 | Goes back. | The overview returns with the same range and platforms, read from the address bar. | Losing the filter on back navigation forces the setup again. |
| 6 | Copies the address and opens it in a new tab. | The same view renders. | none |

**Expected outcome:** Sam knows last month's performance, the trend against the previous month and the top post, in a few clicks.

**Alternative paths and edge cases:**

- The address bar holds an unknown range or platform (hand-edited link): the app falls back to the defaults and rewrites the address to valid values, with no error page.
- Sam picks the 365-day preset: no previous window of equal length exists in the dataset, so each delta reads "no comparison" instead of a misleading number.
- Sam tries to deselect the last selected platform: the control keeps at least one platform selected.
- Sam picks a custom range partly outside the dataset window: the range is clamped to the dataset and the filter bar says so.

## Journey 2: acting on an alert

**Persona:** Sam. **Scenario:** the overview's latest-alerts list shows an unread, high-severity alert.

| Step | User action | System response | Pain point |
|---|---|---|---|
| 1 | Clicks the alert on the overview. | `/alerts` opens with that alert visible in the feed. | none |
| 2 | Reads the alert, marks it read. | The unread count drops; the read state is saved on the device. | A read state that resets on reload makes the feed useless. |
| 3 | Opens the rule that fired, raises its threshold, saves. | The rule is validated and saved; the feed is re-evaluated against the new rule. | An invalid threshold (empty, not a number) must be refused with a message next to the field. |
| 4 | Adds a new rule: TikTok, completion rate, change below -20 %, window 7 days. | The rule appears enabled in the list; matching alerts appear in the feed. | none |
| 5 | Reloads the page. | Rules and read state are as Sam left them. | none |

**Expected outcome:** Sam has dealt with the alert and tuned the rules so the next one is relevant.

**Alternative paths and edge cases:**

- Sam disables a rule: its alerts leave the feed and it stops producing new ones until re-enabled.
- Sam deletes a rule: the rule and its alerts are removed.
- The stored rules come from an older build with a different schema: they are migrated, or replaced by the defaults when migration is impossible, and the app keeps working.

## Journey 3: planning the week

**Persona:** Sam. **Scenario:** Sam wants to see what is scheduled this week and export last quarter's posts for a report.

| Step | User action | System response | Pain point |
|---|---|---|---|
| 1 | Opens `/calendar`, switches to week view. | The week starts on the day set in settings; chips show posts colored by platform, each with its platform name. | Color alone would fail color-blind users: chips carry text too. |
| 2 | Filters status to "scheduled". | Only scheduled posts remain. | none |
| 3 | Clicks a chip. | A drawer opens with the post's summary and a link to its detail page; focus moves into the drawer and returns to the chip on close. | Losing keyboard focus on close strands keyboard users. |
| 4 | Opens `/posts`, picks the 90-day preset, hides two columns, sorts by engagement rate. | The table updates within the responsiveness budget. | A slow sort on 2,000 rows feels broken. |
| 5 | Exports to CSV. | A file downloads with exactly the rows, order and visible columns on screen, escaped per RFC 4180. | Titles with commas, quotes or newlines must not break the file. |

**Expected outcome:** Sam sees the week's plan and has a CSV of the quarter for a report.

**Alternative paths and edge cases:**

- No post matches the filters: the calendar and the table show an empty state that names the filters to loosen.
- The post id in `/posts/<id>` does not exist: the not-found page offers a way back to the posts table.
- A scheduled or draft post is opened: the detail says it is not published yet and shows no metrics.
