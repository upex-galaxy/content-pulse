---
key: CP-13
title: Not-found page, accessibility and no external requests
epic: EPIC-CP-E1 Workspace foundation
module: bootstrap
labels: [mvp, a11y, privacy, quality]
status: ready-for-dev
tracker: none
depends_on:
  hard: [CP-1]
  soft: [CP-4, CP-5, CP-6, CP-7, CP-8, CP-9, CP-10, CP-11, CP-12]
requirements: [FR-023, FR-024, FR-025]
adrs: [ADR-0028]
---

# CP-13: Not-found page, accessibility and no external requests

## Story

As Sam, the solo content operator, I want a helpful not-found page, full keyboard access with visible focus, readable contrast in both themes, and no request ever leaving my device, so that the product is accessible and private.

## Screen spec

Owner spec route table (§1.2): "any other | 404 | a page with a way back".

- Inside the frame (sidebar visible, no filter bar); h1 "Page not found", one sentence, `button-primary` link to Overview; for an unknown post id, a second link to Posts.
- Cross-app: skip link "Skip to content" as the first focusable element; landmarks (navigation, header, main); `focus-ring` everywhere.
- Fidelity: spec-only (D-RUN-1).

## INVEST notes

- **Independent:** the 404 page needs only the frame; the cross-app criteria are checked once the pages exist (soft edges).
- **Negotiable:** the wording of the 404 page.
- **Valuable:** accessibility and privacy are definition-of-done items 6 and 7.
- **Estimable:** small page plus a checklist.
- **Small:** the page and the baseline (skip link, landmarks, focus style); each page story keeps its own widgets accessible.
- **Testable:** browser checks, Lighthouse, a network log and a source scan.

## Acceptance criteria

```gherkin
Feature: Not-found page, accessibility and no external requests

  Scenario: Unknown routes show the not-found page
    When I open "/does-not-exist"
    Then I see the not-found page inside the frame
    And a link takes me to the Overview

  Scenario: Unknown platform
    When I open "/platforms/myspace"
    Then I see the not-found page

  Scenario: Unknown post
    When I open "/posts/unknown-id"
    Then I see the not-found page with links to the Overview and to Posts

  Scenario: Skip link
    Given I load any page
    When I press Tab once
    Then a visible "Skip to content" link has focus
    And activating it moves focus to the main content

  Scenario: Keyboard reaches every control
    Given any page in light or dark theme
    When I move through it with Tab and Shift+Tab
    Then every interactive control receives focus in a logical order
    And the focus ring is visible on each

  Scenario: Contrast meets AA in both themes
    Given any page in light theme and in dark theme
    Then text contrast is at least 4.5:1 and data marks and outlines at least 3:1

  Scenario: Lighthouse accessibility score
    When Lighthouse desktop runs on "/", "/posts" and "/calendar" against the production server
    Then Accessibility is 95 or more and Best Practices is 95 or more
    But if Chrome is not available the gap is recorded as not measured

  Scenario: No request leaves the local host
    Given the production server on localhost:3000
    When I open every route with the network log recording
    Then every request goes to localhost

  Scenario: The source holds no remote asset
    When the source scan runs over the app source
    Then it finds no remote http or https URL, no "next/font/google" and no remote image

  Scenario: Reduced motion
    Given my OS prefers reduced motion
    Then non-essential animations do not play
```

## Out of scope

- Fixing accessibility defects inside a feature's widgets: each page story owns its widgets; this story reports them.

## Dependencies

- Hard: CP-1 (the frame).
- Soft: CP-4 to CP-12 (the cross-app scenarios are verified once those pages exist, in the quality round).

## Owning module and boundaries

Module `bootstrap` for the not-found page and the baseline (round 2, `src/app/` not-found and layout). The cross-app scenarios are verified by the quality round (`qa-perf`), which writes the network log, the source scan and Lighthouse results to its report.

## Traceability

PRD US 1.4, FR-023, FR-024, FR-025, NFR-A1 to NFR-A7, NFR-S1, ADR-0028.
