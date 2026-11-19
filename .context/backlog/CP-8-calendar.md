---
key: CP-8
title: Content calendar
epic: EPIC-CP-E4 Content planning
module: calendar
labels: [mvp, ui, page]
status: ready-for-dev
tracker: none
depends_on:
  hard: [CP-1, CP-2, CP-3]
  soft: [CP-7, CP-12]
requirements: [FR-016]
adrs: [ADR-0001, ADR-0026]
---

# CP-8: Content calendar

## Story

As Sam, the solo content operator, I want a content calendar with month, week and agenda views of published, scheduled and draft posts, colored by platform and filterable by platform and status, so that I see my plan next to my results.

## Screen spec

Owner spec route table (§1.2), row `/calendar`: "month, week and agenda views; published, scheduled and draft posts as chips colored by platform; filter by platform and status; a click opens the post detail drawer".

- h1 "Calendar"; filter bar with platforms only; a toolbar with the view switch (Month, Week, Agenda), previous, next, "Reference date" (back to the reference date) and the status filter (published, scheduled, draft).
- Month: a 6-by-7 grid; week: 7 day columns; agenda: posts grouped by day for the visible period.
- Chips: `platform-chip` with the platform dot, platform name (or its short label) and title; status shown by an icon and text, not color.
- A month cell with more chips than fit shows "+N more", which opens the day in agenda view.
- The drawer (`drawer`): title, platform, format, status, date, key totals for published posts, link "Open post" to `/posts/<id>`.
- Fidelity: spec-only (D-RUN-1).

## INVEST notes

- **Independent:** posts from the engine; the drawer from the kit; the detail page is only a link target (soft).
- **Negotiable:** how many chips a month cell holds before "+N more".
- **Valuable:** the plan next to the numbers.
- **Estimable:** three views over one post list.
- **Small:** one page.
- **Testable:** date bucketing and week start are unit-tested.

## Acceptance criteria

```gherkin
Feature: Content calendar

  Scenario: Default view
    When I open "/calendar"
    Then the month view shows the month that contains the reference date

  Scenario: Switch views
    When I switch to "Week"
    Then the week containing the visible date is shown
    And the URL contains "view=week" and the date

  Scenario: Week start follows settings
    Given the week-start setting is "sunday"
    Then month and week views start their weeks on Sunday

  Scenario: Navigate periods
    When I press "next" in month view
    Then the following month is shown
    And "Reference date" brings back the month of the reference date

  Scenario: Posts of every status
    Then published posts appear on their publish date
    And scheduled and draft posts appear on their planned date after the reference date

  Scenario: Chips are colored and labelled by platform
    Then each chip shows its platform color and the platform name in text
    And its status as an icon with text

  Scenario: Filter by status
    When I set the status filter to "scheduled"
    Then only scheduled posts remain

  Scenario: Filter by platform
    Given the platforms "youtube" and "linkedin" are selected in the filter bar
    Then only their posts appear

  Scenario: Overflowing day
    Given a day with more posts than the month cell fits
    Then the cell shows "+N more"
    And activating it shows that day in agenda view

  Scenario: Open the drawer
    When I activate a chip with the mouse or with Enter
    Then the post drawer opens with the post's summary and an "Open post" link
    And focus moves into the drawer and returns to the chip on close

  Scenario: Empty period
    Given no post matches the filters in the visible period
    Then an empty state names the filters to loosen
```

## Out of scope

- Creating, moving or editing posts (drag and drop, rescheduling).

## Dependencies

- Hard: CP-1, CP-2, CP-3.
- Soft: CP-7 (the drawer links to the detail page), CP-12 (week start; until it lands the setting holds its default).

## Owning module and boundaries

Module `calendar` (round 3). Writes `src/features/calendar/` and the `/calendar` route file only.

## Traceability

PRD US 4.1, FR-016, journey 3 steps 1 to 3.
