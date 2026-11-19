---
key: CP-7
title: Post detail
epic: EPIC-CP-E3 Content performance
module: posts
labels: [mvp, ui, page]
status: ready-for-dev
tracker: none
depends_on:
  hard: [CP-1, CP-2, CP-3]
  soft: [CP-6]
requirements: [FR-015]
adrs: [ADR-0001]
---

# CP-7: Post detail

## Story

As Sam, the solo content operator, I want a post detail page with lifetime metrics, the daily curve of the first 30 days, a comparison with the account median, tags and campaign, so that I understand one post's performance.

## Screen spec

Owner spec route table (§1.2), row `/posts/[id]`: "lifetime metrics, daily curve for the first 30 days, comparison with the account median, tags and campaign".

- No filter bar. A back link to Posts that keeps the last filter params when known.
- Header: title (h1), `platform-chip`, format, status, date, duration (mono id under it).
- Lifetime metrics as `kpi-tile`s without sparklines; a 30-day curve chart (metric picker over the post's metrics); a comparison table "this post / account median / difference"; tags and campaign as chips.
- Fidelity: spec-only (D-RUN-1).

## INVEST notes

- **Independent:** reads one post and its account from the engine.
- **Negotiable:** which metrics get a tile and which stay in the comparison table.
- **Valuable:** explains why a post worked.
- **Estimable:** curve and median come from the engine.
- **Small:** one page.
- **Testable:** median and curve values are unit-tested.

## Acceptance criteria

```gherkin
Feature: Post detail

  Scenario: Lifetime metrics
    Given a published post
    When I open "/posts/<id>"
    Then I see its title, platform, format, date and duration
    And its lifetime impressions, reach, views, engagements, engagement rate, clicks, saves, shares, comments, likes, watch time, completion rate and followers gained

  Scenario: First 30 days curve
    Then a chart shows the post's daily values for days 1 to 30 after publishing
    And the chart has a text alternative

  Scenario: Recent post curve is truncated
    Given a post published 10 days before the reference date
    Then the curve shows 10 days and says the rest is not available yet

  Scenario: Comparison with the account median
    Then a table shows each metric for this post, the median of the same account's published posts, and the difference in percent

  Scenario: Tags and campaign
    Then the tags and the campaign of the post are shown

  Scenario: Scheduled or draft post
    Given a scheduled post
    When I open its detail
    Then I see its planned date and status
    And a message says it has no metrics yet, with no metric tiles

  Scenario: Unknown post
    When I open "/posts/unknown-id"
    Then I see the not-found page with links to the Overview and to Posts

  Scenario: Way back
    Given I came from "/posts?range=90d"
    When I activate the back link
    Then I return to "/posts?range=90d"
```

## Out of scope

- Editing the post, its tags or campaign.

## Dependencies

- Hard: CP-1, CP-2, CP-3.
- Soft: CP-6 (same module; the table links here).
- Linked from: CP-4 top posts, CP-8 drawer, CP-10 alerts with a post.

## Owning module and boundaries

Module `posts` (round 3, with CP-6). Writes `src/features/posts/` and the `/posts/[id]` route file only; the posts feature's door exports nothing other features need.

## Traceability

PRD US 3.2, FR-015, journey 1 step 4, journey 3 edge cases.
