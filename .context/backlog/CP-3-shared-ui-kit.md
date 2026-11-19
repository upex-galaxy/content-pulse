---
key: CP-3
title: Shared UI kit, CSV export and storage
epic: EPIC-CP-E1 Workspace foundation
module: bootstrap
labels: [mvp, ui, foundation-kit]
status: ready-for-dev
tracker: none
depends_on:
  hard: []
  soft: [CP-1]
requirements: [FR-007, FR-008, FR-009, FR-010]
adrs: [ADR-0027, ADR-0028]
---

# CP-3: Shared UI kit, CSV export and storage

## Story

As Sam, the solo content operator, I want consistent tiles, charts, tables, drawers, empty and error states, CSV export on every table and settings that persist on my device, so that every page behaves the same way.

## Screen spec

No page of its own. Components per `DESIGN.md` §Components: `kpi-tile` (label, value, delta with arrow and window in words, sparkline), chart wrapper (`chart-panel`, legend with text labels, tooltip, text alternative), data table (`data-table-header`, `data-table-row`, sort with `aria-sort`, column filters, text search, column visibility, pagination or virtualization, CSV export button), `drawer`, `modal`, `empty-state`, error state, `skeleton`, `platform-chip`, severity badges, metric picker. Fidelity: spec-only (D-RUN-1).

## INVEST notes

- **Independent:** builds on the tokens only; the frame (CP-1) is a soft neighbor in the same round.
- **Negotiable:** pagination or virtualization, whichever meets the budget; the chart library is the conductor's call in round 2.
- **Valuable:** every page reuses these parts; one CSV and one storage path for the whole app.
- **Estimable:** known component list.
- **Small:** shared parts only, no page.
- **Testable:** CSV, storage and formatting are pure and unit-tested; components are checked in the browser.

## Acceptance criteria

```gherkin
Feature: Shared UI kit, CSV export and storage

  Scenario: CSV export follows RFC 4180
    Given a table view with a title cell 'He said "hi", then
    left'
    When I export the view to CSV
    Then the cell is written as "He said ""hi"", then<CRLF>left" in quotes
    And lines end with CRLF and the file is UTF-8

  Scenario: CSV export matches the view on screen
    Given a table sorted by engagement rate with two columns hidden and a text search applied
    When I export to CSV
    Then the file has the same rows in the same order and only the visible columns
    And numbers are written raw, without locale formatting

  Scenario: CSV export neutralizes formulas
    Given a text cell that starts with "=", "+", "-" or "@"
    When I export to CSV
    Then the cell is prefixed with "'"
    And numeric cells are not prefixed

  Scenario: CSV file name
    When I export the posts table for a range from 2026-08-01 to 2026-08-30
    Then the file is named "content-pulse-posts-2026-08-01-2026-08-30.csv"

  Scenario: Stored data is namespaced and versioned
    When the app saves settings
    Then the key starts with "content-pulse:"
    And the stored object carries a schema version

  Scenario: An older stored object is migrated
    Given stored settings with an older schema version
    When the app loads settings
    Then they are migrated to the current version and saved back

  Scenario: Corrupt storage falls back to defaults
    Given the stored settings value is not valid JSON
    When any page loads
    Then the page renders with default settings and no error page

  Scenario: Storage unavailable
    Given local storage throws on access
    When the app starts
    Then it runs on in-memory defaults
    And tells me once that preferences will not be saved

  Scenario: Clear all removes only the namespace
    Given keys under "content-pulse:" and a key "other-app:x"
    When the wrapper clears all local data
    Then every "content-pulse:" key is removed and "other-app:x" remains

  Scenario: Numbers follow settings
    Given number format "de-DE" and compact numbers on
    When the formatter renders 1234567
    Then it shows "1,2 Mio." or the locale's compact form
    And with compact numbers off it shows "1.234.567"

  Scenario: Components meet the accessibility bar
    Given any kit component in light or dark theme
    Then it is operable by keyboard with a visible focus ring
    And its text and outlines meet the contrast pairs of DESIGN.md

  Scenario: Drawer and modal manage focus
    When I open a drawer from a trigger
    Then focus moves into the drawer and stays there while it is open
    And Escape closes it and focus returns to the trigger

  Scenario: Widgets have loading, empty and error states
    Given a widget with no data for the current filter
    Then it shows an empty state that names the filters to loosen
```

## Out of scope

- Page-specific compositions (each page story).
- The settings page UI (CP-12).

## Dependencies

- Soft: CP-1 (same round; the frame hosts the kit).
- Unblocks: CP-4 to CP-12 (hard), CP-1 theme persistence (soft).

## Owning module and boundaries

Module `bootstrap` (round 2). Writes the shared UI kit and CSV, formatting code in the platform layer (folder fixed by the bootstrap plan, outside every feature folder), and `src/platform/storage/` with the `Settings` type and defaults in `src/platform/settings/` (both in the platform layer, as built in round 2).

## Traceability

PRD US 1.3, FR-007, FR-008, FR-009, FR-010, ADR-0027, ADR-0028, NFR-S5.
