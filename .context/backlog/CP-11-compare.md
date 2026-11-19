---
key: CP-11
title: Compare
epic: EPIC-CP-E2 Performance monitoring
module: compare
labels: [mvp, ui, page]
status: ready-for-dev
tracker: none
depends_on:
  hard: [CP-1, CP-2, CP-3]
  soft: [CP-4]
requirements: [FR-020]
adrs: [ADR-0001, ADR-0026]
---

# CP-11: Compare

## Story

As Sam, the solo content operator, I want to compare 2 to 4 series side by side (platform against platform, or a period against the previous one), so that I can see which platform or period did better.

## Screen spec

Owner spec route table (§1.2), row `/compare`: "2 to 4 series side by side: platform against platform, or one period against the previous one; same metric picker as the overview".

- h1 "Compare"; filter bar with range and platforms.
- Toolbar: mode switch (Platforms, Periods), series picker (platform mode: 2 to 4 platforms), metric picker (the kit's, same catalog as the overview).
- A time chart: `chart-series-<platform>` in platform mode; `chart-series-current-period` against `chart-series-previous-period` (dashed) in period mode.
- A summary table under the chart: series, total, daily average, delta against the first series (platform mode) or against the previous window (period mode).
- Fidelity: spec-only (D-RUN-1).

## INVEST notes

- **Independent:** engine selectors and the kit's metric picker; the overview is only a pattern reference (soft).
- **Negotiable:** the summary table's columns.
- **Valuable:** answers "which did better".
- **Estimable:** one chart, one table, two modes.
- **Small:** one page.
- **Testable:** series math is unit-tested.

## Acceptance criteria

```gherkin
Feature: Compare

  Scenario: Platform mode
    Given mode "platforms" with series "youtube", "instagram" and "tiktok" and metric "reach"
    When I open "/compare"
    Then the chart shows three reach series over the range, one per platform
    And the summary table shows total, daily average and delta per series

  Scenario: Period mode
    Given mode "periods", the range "30d" and metric "impressions"
    Then the chart shows the range against the previous 30 days for the selected platforms
    And the previous period series is drawn dashed

  Scenario: At most four series
    Given four series are chosen
    Then adding a fifth is not possible and a hint says the limit is four

  Scenario: At least two series
    Given one series is chosen in platform mode
    Then the page asks me to add another series and shows no comparison

  Scenario: No previous window in period mode
    Given mode "periods" and the range "365d"
    Then the page explains that no previous period of the same length exists
    And suggests a shorter range

  Scenario: The view is shareable
    When I change mode, series or metric
    Then the URL contains "mode", "series" and "metric"
    And opening that URL restores the same comparison

  Scenario: Same metric catalog as the overview
    Then the metric picker offers the same metrics as the overview's picker
```

## Out of scope

- Comparing arbitrary non-adjacent periods.

## Dependencies

- Hard: CP-1, CP-2, CP-3 (metric picker in the kit).
- Soft: CP-4 (pattern reference for charts and tiles).

## Owning module and boundaries

Module `compare` (round 4). Writes `src/features/compare/` and the `/compare` route file only.

## Traceability

PRD US 2.3, FR-020, ADR-0026.
