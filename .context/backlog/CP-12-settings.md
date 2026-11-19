---
key: CP-12
title: Settings
epic: EPIC-CP-E7 Preferences and local data
module: settings
labels: [mvp, ui, page, persistence]
status: ready-for-dev
tracker: none
depends_on:
  hard: [CP-1, CP-3]
  soft: [CP-2]
requirements: [FR-021, FR-022]
adrs: [ADR-0026, ADR-0027]
---

# CP-12: Settings

## Story

As Sam, the solo content operator, I want to set the theme, default date range, enabled platforms, number format, week start, compact numbers and alert defaults, export my settings as JSON and reset all local data, so that the product works my way and I can start over.

## Screen spec

Owner spec route table (§1.2), row `/settings`: "theme (light, dark, system), default date range, enabled platforms, number format, week start, compact numbers, alert defaults, export settings as JSON, reset all local data".

- h1 "Settings"; no filter bar. Sections as `card`s: Appearance (theme), Data defaults (default range, enabled platforms), Display (number format, week start, compact numbers), Alerts (default window days, default condition), Your data (Export settings, Reset all local data).
- Each change saves at once and a `toast` confirms it.
- "Reset all local data" is a `button-destructive` that opens a confirmation `modal` naming what will be deleted (settings, alert rules, alert read state).
- Fidelity: spec-only (D-RUN-1).

## Defaults

| Setting | Values | Default |
|---|---|---|
| theme | light, dark, system | system |
| default range | 7d, 30d, 90d, 365d | 30d |
| enabled platforms | any non-empty subset of the five | all five |
| number format | en-US (1,234.5), de-DE (1.234,5), fr-FR (1 234,5) | en-US |
| week start | monday, sunday | monday |
| compact numbers | on, off | on |
| alert defaults | window 1 to 90 days; condition above, below, change % | 7 days, change % |

The `Settings` type, defaults and versioned storage come from CP-3; this story builds the page.

## INVEST notes

- **Independent:** the page writes through the storage wrapper; other pages read the same object.
- **Negotiable:** grouping of the sections.
- **Valuable:** the product works the operator's way; reset gives a clean start.
- **Estimable:** a form over a known object.
- **Small:** one page.
- **Testable:** export and reset are unit-tested on the wrapper; effects are checked in the browser.

## Acceptance criteria

```gherkin
Feature: Settings

  Scenario: Changes save at once
    When I change the number format to "de-DE"
    Then a confirmation appears
    And after a reload the number format is still "de-DE"

  Scenario: Theme change applies immediately
    When I set the theme to "dark"
    Then the page switches to the dark tokens without a reload

  Scenario: Default range feeds the filter
    Given I set the default range to "90d"
    When I open "/" with no filter params
    Then the filter bar shows "Last 90 days"

  Scenario: Enabled platforms feed the filter
    Given I disable "facebook"
    Then the filter bar no longer offers Facebook
    And "/platforms/facebook" shows the disabled notice

  Scenario: At least one platform stays enabled
    Given only "youtube" is enabled
    When I try to disable "youtube"
    Then it stays enabled and a hint says one platform is required

  Scenario: Week start feeds the calendar and the heatmap
    Given I set the week start to "sunday"
    Then the calendar and the audience heatmap start their weeks on Sunday

  Scenario: Compact numbers
    Given compact numbers is off
    Then KPI values show full numbers such as "1,234,567"

  Scenario: Export settings
    When I activate "Export settings"
    Then a file "content-pulse-settings.json" downloads
    And it contains every setting and the schema version

  Scenario: Reset all local data
    Given I changed settings, created an alert rule and read an alert
    When I activate "Reset all local data" and confirm
    Then every "content-pulse:" key is removed
    And the settings show their defaults, the default alert rules return and every alert is unread

  Scenario: Cancel the reset
    When I activate "Reset all local data" and cancel
    Then nothing is removed
```

## Out of scope

- Importing settings from a file.

## Dependencies

- Hard: CP-1 (frame, theme hook), CP-3 (settings type, storage, kit).
- Soft: CP-2 (default alert rules restored after reset).
- Consumed by: CP-1 filter defaults, CP-5 enabled platforms, CP-8 and CP-9 week start, CP-10 alert defaults, the kit formatter.

## Owning module and boundaries

Module `settings` (round 4). Writes `src/features/settings/` and the `/settings` route file only; it never changes the `Settings` schema (CP-3 owns it; a needed field is an `ask` to the conductor).

## Traceability

PRD US 7.1, FR-021, FR-022, ADR-0027.
