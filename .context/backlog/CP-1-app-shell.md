---
key: CP-1
title: App shell, theme and filter bar
epic: EPIC-CP-E1 Workspace foundation
module: bootstrap
labels: [mvp, ui, foundation-shell]
status: ready-for-dev
tracker: none
depends_on:
  hard: []
  soft: [CP-3]
requirements: [FR-001, FR-002, FR-003]
adrs: [ADR-0026, ADR-0027, ADR-0028]
---

# CP-1: App shell, theme and filter bar

## Story

As Sam, the solo content operator, I want a sidebar, a global filter bar (date range and platforms) kept in the address bar, and a light, dark or system theme with no flash on load, so that every page shares one frame and I can share a view as a link.

## Screen spec

Global parts from the owner spec (§1.2): "sidebar navigation, a top filter bar (date range presets 7, 30, 90, 365 days and custom; platform multi-select) kept in the URL search params so a view can be shared, a theme toggle with no flash on load".

- Frame per `DESIGN.md` §Layout: `sidebar` (240px, icon rail below 1024px, off-canvas below 768px), sticky `filter-bar` (56px), content max 1440px.
- Sidebar entries: Overview, Platforms (YouTube, Instagram, Facebook, TikTok, LinkedIn), Posts, Calendar, Audience, Alerts, Compare, Settings; active entry uses `nav-item-active`.
- Filter bar controls per page (FR-002): range and platforms on `/`, `/posts`, `/audience`, `/compare`; range only on `/platforms/[platform]`; platforms only on `/calendar`; hidden on `/posts/[id]`, `/alerts`, `/settings` and the 404 page.
- Every route of the owner spec's route table exists as a stub page inside the frame, so feature workers only fill their own route.
- Fidelity: spec-only (divergence D-RUN-1 in `DESIGN.md`).

## INVEST notes

- **Independent:** needs no other story to start; the theme read uses the settings key format of CP-3 (soft).
- **Negotiable:** the sidebar's collapse behavior on narrow viewports may be simplified if the budget is tight.
- **Valuable:** every page depends on the frame and the shared filter.
- **Estimable:** known parts (layout, URL params, theme script).
- **Small:** shell only; no page content beyond stubs.
- **Testable:** URL parsing is pure and unit-tested; theme and navigation are checked in the browser.

## Acceptance criteria

```gherkin
Feature: App shell, theme and filter bar

  Scenario: Every route renders inside the frame
    Given the app is running
    When I open each route of the route table
    Then each page shows the sidebar and its main content
    And the sidebar marks the entry of the current page as active

  Scenario: The filter defaults come from settings
    Given no filter params are in the URL
    And the settings default range is "30d" and all five platforms are enabled
    When I open "/"
    Then the filter bar shows "Last 30 days" and all five platforms selected

  Scenario: Changing the filter updates the URL
    Given I am on "/"
    When I pick the "90d" preset and deselect "facebook"
    Then the URL contains "range=90d" and "platforms=youtube,instagram,tiktok,linkedin"
    And the page does not fully reload

  Scenario: The filter survives navigation and sharing
    Given the URL of "/" contains "range=7d&platforms=tiktok"
    When I click "Posts" in the sidebar
    Then the URL of "/posts" contains "range=7d&platforms=tiktok"
    And opening the same URL in a new tab shows the same filter

  Scenario: Invalid filter params are normalized
    Given I open "/?range=12d&platforms=myspace"
    Then the filter falls back to the settings defaults
    And the URL is rewritten to the valid default values
    And no error page is shown

  Scenario: A custom range outside the dataset window is clamped
    Given I open "/?range=custom&from=2000-01-01&to=2000-02-01"
    Then the range is clamped to the dataset window
    And the filter bar shows a notice that the range was adjusted

  Scenario: At least one platform stays selected
    Given only "youtube" is selected
    When I try to deselect "youtube"
    Then "youtube" stays selected

  Scenario Outline: The filter bar shows the controls of each page
    When I open "<route>"
    Then the range control is "<range>" and the platform control is "<platforms>"

    Examples:
      | route               | range   | platforms |
      | /                   | shown   | shown     |
      | /platforms/youtube  | shown   | hidden    |
      | /calendar           | hidden  | shown     |
      | /alerts             | hidden  | hidden    |
      | /settings           | hidden  | hidden    |

  Scenario: The theme applies before first paint
    Given my stored theme is "dark" and my OS prefers light
    When I load any page
    Then the first painted frame uses the dark tokens
    And no frame of the light theme is shown

  Scenario: The system theme follows the OS
    Given my theme setting is "system"
    When the OS switches from light to dark
    Then the page switches to the dark tokens without a reload

  Scenario: The theme toggle persists
    When I switch the theme to "light" with the toggle
    And I reload the page
    Then the page loads in the light theme
```

## Out of scope

- Page content beyond stubs (CP-4 to CP-12).
- The settings page itself (CP-12); this story only reads the defaults.

## Dependencies

- Soft: CP-3 (the storage wrapper owns the settings key the theme script reads; both land in the same round).
- Unblocks: every page story (CP-4 to CP-13).

## Owning module and boundaries

Module `bootstrap` (round 2). Writes `src/app/` (root layout, theme script, route stubs, not-found shell), `src/features/shell/`, and the URL filter parser in `src/platform/`.

## Traceability

PRD US 1.1, FR-001, FR-002, FR-003, ADR-0026, ADR-0027 (theme-script exception), ADR-0028.
