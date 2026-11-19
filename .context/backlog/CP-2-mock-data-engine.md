---
key: CP-2
title: Mock data engine
epic: EPIC-CP-E1 Workspace foundation
module: bootstrap
labels: [mvp, data, foundation-data]
status: ready-for-dev
tracker: none
depends_on:
  hard: []
  soft: []
requirements: [FR-004, FR-005, FR-006]
adrs: [ADR-0001]
---

# CP-2: Mock data engine

## Story

As Sam, the solo content operator, I want every page to show the same deterministic data on every load, so that numbers are stable and comparable between visits and tests.

## Screen spec

No screen. The engine feeds every page. Data model per the owner spec §1.3 and `.context/SRS/architecture-specs.md` §2: `Platform`, `Account`, `Post`, `PostTotals`, `PostCurve` (derived), `AccountDaily`, `AudienceSnapshot`, `AlertRule`, `Alert`.

## INVEST notes

- **Independent:** pure TypeScript, no UI, no other story needed.
- **Negotiable:** the decay curve's shape and the default rule set may be tuned while numbers stay plausible.
- **Valuable:** every page reads only from it (`ADR-0001`).
- **Estimable:** entity list and volumes are fixed.
- **Small:** generation, selectors and alert evaluation; no UI.
- **Testable:** fully unit-testable; determinism is a test.

## Acceptance criteria

```gherkin
Feature: Mock data engine

  Scenario: The dataset is deterministic
    Given the engine runs twice with its fixed seed
    Then both runs produce identical posts, account-daily rows and audience snapshots

  Scenario: The dataset has the specified size
    When the engine generates the dataset
    Then it contains about 2,000 posts across the five platforms
    And it contains exactly 1,825 account-daily rows, 365 per platform, ending on the reference date
    And it contains one audience snapshot per platform

  Scenario: The reference date replaces the clock
    Given the system clock shows any date
    When the engine generates the dataset
    Then every preset range ends on the engine's fixed reference date

  Scenario: Post statuses are placed in time
    When the engine generates the dataset
    Then published posts are dated within the dataset window
    And scheduled and draft posts are dated within the 30 days after the reference date
    And only published posts have non-zero totals

  Scenario: Avatars are local
    When the engine generates accounts
    Then each avatar is a generated SVG string and references no URL

  Scenario: Post curves are derived, never stored
    Given a published post with lifetime views of 10,000
    When I request its post curve
    Then I get 30 daily values whose sum equals 10,000 within rounding
    And the dataset object holds no stored curve

  Scenario: Selectors filter by range and platforms
    Given a range of "30d" and platforms "youtube" and "tiktok"
    When I request account totals and posts
    Then only rows of those platforms dated within the range are included

  Scenario: Deltas use the previous window
    Given a range of "30d"
    When I request the reach delta
    Then it compares the 30 days of the range with the 30 days before them

  Scenario: No previous window, no comparison
    Given a range of "365d"
    When I request any delta
    Then the delta is "no comparison"

  Scenario: Derived metrics follow the SRS definitions
    When I request engagement rate, CTR, watch hours, average view duration, story exits and Reels plays
    Then each value matches its definition in architecture-specs.md section 2.2

  Scenario: Alert rules evaluate into alerts
    Given the rule "reach, all platforms, change % below -20, window 7 days, enabled"
    When the engine evaluates alerts
    Then an alert fires on each day the condition turns true
    And each alert id is "<ruleId>:<date>"
    And its severity is low, medium or high by how far the value passed the threshold

  Scenario: Disabled rules produce no alerts
    Given a rule that is disabled
    When the engine evaluates alerts
    Then no alert has that rule id

  Scenario: Default rules exist
    Given no rules are stored
    When the engine evaluates alerts
    Then it uses its default rule set and produces at least one alert

  Scenario: Generation and selection are fast
    When the benchmark script runs generation and a filter plus sort over all posts
    Then generation takes under 50 ms and the filter plus sort under 100 ms
```

## Out of scope

- Any real platform data or network source.
- Persistence of rules and read state (CP-3 storage, CP-10 UI).

## Dependencies

- None. Unblocks CP-4 to CP-12.

## Owning module and boundaries

Module `bootstrap` (round 2). Writes `src/adapters/mock-data/` only (GUARD adapters layer), with unit tests next to it. Owns the seed, the reference date constant, the metric catalog and the default alert rules.

## Traceability

PRD US 1.2, FR-004, FR-005, FR-006, ADR-0001.
