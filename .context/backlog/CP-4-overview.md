---
key: CP-4
title: Overview
epic: EPIC-CP-E2 Performance monitoring
module: overview
labels: [mvp, ui, page]
status: ready-for-dev
tracker: none
depends_on:
  hard: [CP-1, CP-2, CP-3]
  soft: [CP-7, CP-10]
requirements: [FR-011, FR-012]
adrs: [ADR-0001, ADR-0026]
---

# CP-4: Overview

## Story

As Sam, the solo content operator, I want an overview with KPI tiles, deltas, sparklines, reach over time by platform, top 5 posts, platform share and the latest 5 alerts, so that I see in one screen how everything is doing.

## Screen spec

Owner spec route table (§1.2), row `/`: "KPI tiles (followers, reach, impressions, engagement rate, views, posts published) with period-over-period delta and sparkline; reach-over-time chart split by platform; top 5 posts; platform share donut; latest 5 alerts".

- h1 "Overview"; filter bar with range and platforms.
- Row 1: six `kpi-tile`s (2, 3 or 6 per row by breakpoint, `DESIGN.md` §Layout).
- Row 2: the time chart (12 columns) with a metric picker defaulting to reach, one `chart-series-<platform>` per selected platform.
- Row 3: top 5 posts (table or list, 6 to 8 columns), platform share donut (4 columns), latest 5 alerts (rest).
- Fidelity: spec-only (D-RUN-1); reuse the kit components of CP-3.

## INVEST notes

- **Independent:** reads only the engine (CP-2) and the kit (CP-3); links to post detail and alerts are plain routes.
- **Negotiable:** layout of row 3 at narrow widths.
- **Valuable:** the product's landing page and the answer to "how is everything doing".
- **Estimable:** widgets come from the kit.
- **Small:** one page.
- **Testable:** values are checked against engine selectors in unit tests; layout in the browser.

## Acceptance criteria

```gherkin
Feature: Overview

  Scenario: Six KPI tiles for the active filter
    Given the range "30d" and all platforms selected
    When I open "/"
    Then I see tiles for followers, reach, impressions, engagement rate, views and posts published
    And each value equals the engine's selector for that metric, range and platforms

  Scenario: Each tile shows its delta and comparison window
    Given the range "30d"
    Then each tile shows a delta in percent with an up or down arrow
    And the tile says the delta is versus the previous 30 days

  Scenario: No comparison for the full year
    Given the range "365d"
    Then each tile's delta reads "no comparison"

  Scenario: Sparklines follow the range
    Given the range "7d"
    Then each tile's sparkline has 7 daily points

  Scenario: Time chart split by platform
    Given platforms "youtube" and "instagram" are selected
    Then the time chart shows reach per day for exactly those two platforms
    And the legend names each platform in text

  Scenario: Metric picker changes the chart and the donut
    When I pick "impressions" in the metric picker
    Then the time chart and the platform share donut show impressions

  Scenario: Top 5 posts
    Then the top posts list shows the 5 posts published in range with the most engagements
    And ties are ordered newest first
    And each post links to its detail page

  Scenario: Latest 5 alerts
    Given alerts exist in range for the selected platforms
    Then the latest alerts list shows the 5 newest with their severity badge
    And unread alerts are marked as unread
    And each alert links to "/alerts"

  Scenario: Filter changes update every widget
    When I deselect "tiktok"
    Then every tile, the chart, the top posts, the donut and the alerts exclude TikTok

  Scenario: Empty filter result
    Given a custom range with no published posts
    Then post-based tiles show 0 and the top posts list shows an empty state

  Scenario: Accessible charts
    Then the time chart and the donut each have a text alternative with their values
```

## Out of scope

- Editing alerts (CP-10); the post detail page itself (CP-7).

## Dependencies

- Hard: CP-1 (frame, filter), CP-2 (selectors, alerts), CP-3 (kit).
- Soft: CP-7 (top post links land on its page), CP-10 (alert read state written there).

## Owning module and boundaries

Module `overview` (round 3). Writes `src/features/overview/` and the `/` route file only.

## Traceability

PRD US 2.1, FR-011, FR-012, journey 1 steps 1 to 4.
