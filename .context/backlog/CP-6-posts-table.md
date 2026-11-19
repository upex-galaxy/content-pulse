---
key: CP-6
title: Posts table
epic: EPIC-CP-E3 Content performance
module: posts
labels: [mvp, ui, page, table]
status: ready-for-dev
tracker: none
depends_on:
  hard: [CP-1, CP-2, CP-3]
  soft: []
requirements: [FR-014, FR-008]
adrs: [ADR-0001, ADR-0026]
---

# CP-6: Posts table

## Story

As Sam, the solo content operator, I want a table of every post in range with sort, column filters, text search, column visibility, pagination or virtualization and CSV export, so that I can find what worked.

## Screen spec

Owner spec route table (§1.2), row `/posts`: "table of every post in range with sort, column filters, text search, column visibility, pagination or row virtualization, export of the current view to CSV".

- h1 "Posts"; filter bar with range and platforms; Export CSV (`button-primary`) at the right of the filter bar.
- Toolbar: text search, column filters (platform, format, campaign), column visibility menu, row count.
- Rows are published posts: every range ends on or before the reference date, and scheduled and draft posts live on the calendar (CP-8).
- Columns: title (link), platform (`platform-chip`), format, date, impressions, reach, views, engagements, engagement rate, clicks, likes, comments, shares, saves, watch time, completion rate, followers gained, tags, campaign. Default visible: title, platform, format, date, impressions, reach, views, engagements, engagement rate.
- Fidelity: spec-only (D-RUN-1); the data table of CP-3.

## INVEST notes

- **Independent:** the kit's data table plus engine selectors.
- **Negotiable:** pagination (50 rows) or virtualization, whichever meets the budget; the default visible columns.
- **Valuable:** the place to find what worked and export it.
- **Estimable:** the table exists in the kit.
- **Small:** one page composition.
- **Testable:** filter and sort results are unit-tested on the selectors; CSV on the kit.

## Acceptance criteria

```gherkin
Feature: Posts table

  Scenario: Rows are the posts in range
    Given the range "30d" and platforms "youtube" and "instagram"
    When I open "/posts"
    Then the table lists every post of those platforms dated in the range
    And the row count matches the engine's selector

  Scenario: Default sort
    Then rows are sorted by date, newest first

  Scenario: Sort by any column
    When I sort by "engagement rate" descending
    Then rows are ordered by engagement rate, highest first
    And the column header exposes aria-sort "descending"

  Scenario: Column filters
    When I filter format to "reel" and campaign to a campaign that has reels
    Then only reels of that campaign remain

  Scenario: Text search
    When I search for "launch"
    Then only posts whose title, tags or campaign contain "launch" remain, case-insensitive

  Scenario: Column visibility
    When I hide "reach" and show "saves"
    Then the table shows "saves" and not "reach"

  Scenario: Large result sets stay usable
    Given the range "365d" and all platforms
    Then the table pages or virtualizes rows so only a window of rows is in the DOM
    And sorting or filtering 2,000 rows completes within the responsiveness budget

  Scenario: Only published posts are listed
    Given any range
    Then every row is a published post with metrics
    And no scheduled or draft post appears

  Scenario: Export the current view
    Given a search, filters, a sort and hidden columns are applied
    When I click "Export CSV"
    Then the downloaded file has exactly the rows, order and visible columns on screen
    And it follows RFC 4180

  Scenario: Empty result
    When no post matches
    Then an empty state names the filters and search to loosen

  Scenario: Title opens the detail
    When I activate a post title
    Then "/posts/<id>" opens for that post
```

## Out of scope

- Persisting column visibility between visits.
- Editing posts.

## Dependencies

- Hard: CP-1, CP-2, CP-3.
- Unblocks: nothing hard; CP-7 is built by the same module.

## Owning module and boundaries

Module `posts` (round 3, with CP-7). Writes `src/features/posts/` and the `/posts` route file only.

## Traceability

PRD US 3.1, FR-014, FR-008, NFR-P5, journey 3 steps 4 and 5.
