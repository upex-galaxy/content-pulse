---
key: CP-9
title: Audience insights
epic: EPIC-CP-E5 Audience insights
module: audience
labels: [mvp, ui, page]
status: ready-for-dev
tracker: none
depends_on:
  hard: [CP-1, CP-2, CP-3]
  soft: [CP-12]
requirements: [FR-017]
adrs: [ADR-0001, ADR-0026]
---

# CP-9: Audience insights

## Story

As Sam, the solo content operator, I want follower growth, age and gender split, top countries and cities, device split and an active-hours heatmap, so that I know who my audience is and when it is active.

## Screen spec

Owner spec route table (§1.2), row `/audience`: "follower growth, age and gender split, top countries and cities, device split, active-hours heatmap (7 by 24)".

- h1 "Audience"; filter bar with range and platforms.
- Follower growth: a time chart (12 columns), one `chart-series-<platform>` per selected platform.
- Age and gender: grouped bars (6 columns); devices: donut or bars (6 columns); top 10 countries and top 10 cities: ranked bar lists with share percent (6 columns each).
- Heatmap: 7 rows (days in week-start order) by 24 columns (hours 0 to 23), `heatmap-cell` from `neutral` (low) to `primary` (high), with a legend and a table alternative.
- A caption says the snapshot is taken at the reference date.
- Fidelity: spec-only (D-RUN-1).

## INVEST notes

- **Independent:** reads audience snapshots and account-daily rows from the engine.
- **Negotiable:** chart types for the splits.
- **Valuable:** who the audience is and when to post.
- **Estimable:** snapshot fields are fixed.
- **Small:** one page.
- **Testable:** the follower-weighted combination is unit-tested.

## Acceptance criteria

```gherkin
Feature: Audience insights

  Scenario: Follower growth follows the filter
    Given the range "90d" and platforms "youtube" and "tiktok"
    When I open "/audience"
    Then the follower growth chart shows daily followers for those two platforms over 90 days

  Scenario: Splits for one platform
    Given only "instagram" is selected
    Then the age, gender, countries, cities and devices charts show the Instagram snapshot

  Scenario: Splits for several platforms
    Given "youtube" and "linkedin" are selected
    Then each split is the follower-weighted combination of the two snapshots
    And each split's shares add up to 100 % within rounding

  Scenario: Top 10 lists
    Then the countries and cities lists each show at most 10 entries ranked by share

  Scenario: Heatmap shape and week start
    Given the week-start setting is "monday"
    Then the heatmap has 7 rows starting with Monday and 24 hour columns
    And it has a legend for low to high activity

  Scenario: Heatmap is accessible
    Then the heatmap has a table alternative with the value of every cell

  Scenario: The snapshot date is stated
    Then a caption says the audience snapshot is taken at the reference date
```

## Out of scope

- Audience history over time beyond follower growth (snapshots are single points).

## Dependencies

- Hard: CP-1, CP-2, CP-3.
- Soft: CP-12 (week start; until it lands the setting holds its default).

## Owning module and boundaries

Module `audience` (round 4). Writes `src/features/audience/` and the `/audience` route file only.

## Traceability

PRD US 5.1, FR-017.
