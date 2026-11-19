---
key: CP-5
title: Platform view
epic: EPIC-CP-E2 Performance monitoring
module: platforms
labels: [mvp, ui, page]
status: ready-for-dev
tracker: none
depends_on:
  hard: [CP-1, CP-2, CP-3]
  soft: [CP-4, CP-12]
requirements: [FR-013]
adrs: [ADR-0001, ADR-0026]
---

# CP-5: Platform view

## Story

As Sam, the solo content operator, I want one view per platform with that platform's own metrics, so that I can read each platform in its own terms.

## Screen spec

Owner spec route table (§1.2), row `/platforms/[platform]` (5 static params: youtube, instagram, facebook, tiktok, linkedin): "the same frame with the platform's own metrics: YouTube watch hours, average view duration, subscribers, Shorts against long-form; Instagram reach, saves, Reels plays, story exits; Facebook reactions, shares, link clicks, page likes; TikTok completion rate, average watch time, shares; LinkedIn impressions, CTR, clicks, follower industry and seniority".

- h1 is the platform name; filter bar with the range only.
- KPI tiles for the platform's metrics, a time chart (metric picker limited to that platform's metrics) in `chart-series-<platform>`, top 5 posts of that platform.
- Platform-specific panel: YouTube Shorts against long-form split; LinkedIn follower industry and seniority bars.
- Fidelity: spec-only (D-RUN-1); same frame and kit as the overview.

## INVEST notes

- **Independent:** one route, five params, data from the engine.
- **Negotiable:** which platform metrics get a tile and which a chart.
- **Valuable:** each platform read in its own vocabulary.
- **Estimable:** derived metrics are defined in the SRS §2.2.
- **Small:** one route template.
- **Testable:** derived values match engine selectors; five static params in the build output.

## Acceptance criteria

```gherkin
Feature: Platform view

  Scenario Outline: Each platform shows its own metrics
    When I open "/platforms/<platform>"
    Then the page title is "<name>"
    And I see tiles for <metrics>

    Examples:
      | platform  | name      | metrics                                                            |
      | youtube   | YouTube   | watch hours, average view duration, subscribers, Shorts against long-form |
      | instagram | Instagram | reach, saves, Reels plays, story exits                              |
      | facebook  | Facebook  | reactions, shares, link clicks, page likes                          |
      | tiktok    | TikTok    | completion rate, average watch time, shares                         |
      | linkedin  | LinkedIn  | impressions, CTR, clicks, follower industry and seniority           |

  Scenario: The five pages are prerendered
    When the production build runs
    Then its route table lists the five platform params as static

  Scenario: Only the range control is shown
    When I open "/platforms/tiktok"
    Then the filter bar shows the range control and no platform control

  Scenario: Values follow the range
    Given the range "90d"
    Then each tile equals the engine's selector for that platform over 90 days
    And each delta compares with the previous 90 days

  Scenario: Top posts of the platform
    Then the top posts list shows only posts of this platform, linking to their detail pages

  Scenario: A disabled platform
    Given "linkedin" is disabled in settings
    When I open "/platforms/linkedin"
    Then I see a notice that LinkedIn is disabled with a link to settings, and no data

  Scenario: Unknown platform
    When I open "/platforms/myspace"
    Then I see the not-found page
```

## Out of scope

- Cross-platform comparison (CP-11).

## Dependencies

- Hard: CP-1, CP-2, CP-3.
- Soft: CP-4 (same frame pattern; whichever lands first is the live reference), CP-12 (enabled platforms; until it lands the setting holds its default).

## Owning module and boundaries

Module `platforms` (round 3). Writes `src/features/platforms/` and the `/platforms/[platform]` route files only.

## Traceability

PRD US 2.2, FR-013, SRS architecture §2.2.
