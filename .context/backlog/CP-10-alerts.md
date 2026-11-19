---
key: CP-10
title: Alerts
epic: EPIC-CP-E6 Alerts
module: alerts
labels: [mvp, ui, page, persistence]
status: ready-for-dev
tracker: none
depends_on:
  hard: [CP-1, CP-2, CP-3]
  soft: [CP-7, CP-12]
requirements: [FR-018, FR-019]
adrs: [ADR-0001, ADR-0027]
---

# CP-10: Alerts

## Story

As Sam, the solo content operator, I want an alert feed with read state and severity, and a rules editor (metric, platform or all, condition, threshold, window, enabled) that persists on my device, so that notable changes come to me.

## Screen spec

Owner spec route table (§1.2), row `/alerts`: "alert feed (read, unread, severity), rules editor (metric, platform or all, above, below or change percent, threshold, window, enabled); rules and read state persist in `localStorage`".

- h1 "Alerts"; no filter bar. Two sections: Feed and Rules (tabs or stacked).
- Feed: filters for read state (all, unread, read) and severity; "Mark all read"; each alert row shows a severity badge (`badge-error` high, `badge-warning` medium, `badge-info` low, each with icon and word), message, date, platform, read toggle, and a post link when it has one; unread rows are marked in text and weight, not color alone.
- Rules: a list of rules with an enabled switch, edit and delete; "New rule" (`button-primary`) opens a form (metric picker, platform or all, condition, threshold, window days, enabled); delete asks for confirmation in a `modal` with `button-destructive`.
- Fidelity: spec-only (D-RUN-1).

## INVEST notes

- **Independent:** evaluation lives in the engine (CP-2), storage in the kit (CP-3).
- **Negotiable:** tabs or stacked sections.
- **Valuable:** turns watching into being told (hypothesis H3).
- **Estimable:** form plus feed.
- **Small:** one page.
- **Testable:** validation and persistence are unit-tested; the flow in the browser.

## Acceptance criteria

```gherkin
Feature: Alerts

  Scenario: The feed lists alerts newest first
    When I open "/alerts"
    Then I see the alerts of the enabled rules, newest first, with an unread count

  Scenario: Filter the feed
    When I filter to "unread" and severity "high"
    Then only unread high-severity alerts remain

  Scenario: Read state persists
    When I mark an alert as read
    And I reload the page
    Then that alert is still read and the unread count is one lower

  Scenario: Mark all read
    When I activate "Mark all read"
    Then every alert in the feed is read

  Scenario: Alert with a post
    Given an alert that references a post
    Then it links to that post's detail page

  Scenario: Create a rule
    When I create the rule "completion rate, tiktok, change % below -20, window 7 days, enabled"
    Then the rule appears in the list as enabled
    And alerts matching it appear in the feed
    And the rule is still there after a reload

  Scenario: New rules start from the alert defaults
    Given the alert defaults in settings are window 14 days and condition "above"
    When I open the new-rule form
    Then the window is 14 and the condition is "above"

  Scenario Outline: Invalid rule input is refused
    When I enter <field> as "<value>" and save
    Then the rule is not saved
    And an error next to the field says "<message>"

    Examples:
      | field     | value | message                         |
      | threshold |       | Enter a number                  |
      | threshold | abc   | Enter a number                  |
      | window    | 0     | Use a window from 1 to 90 days  |
      | window    | 120   | Use a window from 1 to 90 days  |

  Scenario: Thresholds for above and below are positive
    When I set condition "above" and threshold "-5" and save
    Then an error says the threshold must be greater than 0

  Scenario: Disable a rule
    When I disable a rule
    Then its alerts leave the feed until I enable it again

  Scenario: Delete a rule
    When I delete a rule and confirm
    Then the rule and its alerts are removed
    And cancelling the confirmation keeps both

  Scenario: Stored rules from an older build
    Given stored rules with an older schema version
    When I open "/alerts"
    Then the rules are migrated, or replaced by the defaults if migration is impossible
    And the page works
```

## Out of scope

- Notifications outside the app (email, push, sound).

## Dependencies

- Hard: CP-1, CP-2 (evaluation, default rules), CP-3 (storage, kit).
- Soft: CP-7 (alert post links), CP-12 (alert defaults; until it lands they hold their defaults).
- Consumed by: CP-4 latest alerts read the same rules and read state.

## Owning module and boundaries

Module `alerts` (round 4). Writes `src/features/alerts/` and the `/alerts` route file only; rules and read state go through the storage wrapper.

## Traceability

PRD US 6.1, FR-018, FR-019, FR-006, ADR-0027, journey 2.
