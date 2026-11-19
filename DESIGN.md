---
version: alpha
name: Content Pulse Instrument
description: A calm, data-dense instrument panel for one person monitoring five social platforms on local mock data.
colors:
  primary: '#3730A3'
  on-primary: '#FFFFFF'
  secondary: '#475569'
  tertiary: '#0E7490'
  neutral: '#E2E8F0'
  background: '#F4F6FA'
  surface: '#FFFFFF'
  text: '#0F172A'
  border: '#CBD5E1'
  border-strong: '#64748B'
  success: '#15803D'
  warning: '#B45309'
  error: '#B91C1C'
  success-soft: '#DCFCE7'
  success-strong: '#14532D'
  warning-soft: '#FEF3C7'
  warning-strong: '#78350F'
  error-soft: '#FEE2E2'
  error-strong: '#7F1D1D'
  info-soft: '#CFFAFE'
  info-strong: '#164E63'
  platform-youtube: '#DC2626'
  platform-instagram: '#C026D3'
  platform-facebook: '#2563EB'
  platform-tiktok: '#0D9488'
  platform-linkedin: '#7C3AED'
  primary-dark: '#A5B4FC'
  on-primary-dark: '#1E1B4B'
  secondary-dark: '#94A3B8'
  tertiary-dark: '#67E8F9'
  neutral-dark: '#1F2937'
  background-dark: '#0B1120'
  surface-dark: '#111827'
  text-dark: '#E5E7EB'
  border-dark: '#334155'
  border-strong-dark: '#64748B'
  success-dark: '#4ADE80'
  warning-dark: '#FBBF24'
  error-dark: '#F87171'
  platform-youtube-dark: '#F87171'
  platform-instagram-dark: '#E879F9'
  platform-facebook-dark: '#60A5FA'
  platform-tiktok-dark: '#2DD4BF'
  platform-linkedin-dark: '#A78BFA'
typography:
  h1:
    fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    fontSize: 1.5rem
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.01em
  h2:
    fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    fontSize: 1.125rem
    fontWeight: 600
    lineHeight: 1.35
  h3:
    fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    fontSize: 1rem
    fontWeight: 600
    lineHeight: 1.4
  kpi-value:
    fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    fontSize: 1.75rem
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.02em
    fontFeature: tnum
  body-md:
    fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.45
  table-num:
    fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: tnum
  label:
    fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    fontSize: 0.875rem
    fontWeight: 500
    lineHeight: 1.3
  caption:
    fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.35
  mono:
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace'
    fontSize: 0.8125rem
    fontWeight: 400
    lineHeight: 1.45
rounded:
  sm: 4px
  md: 6px
  lg: 10px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
components:
  app-shell:
    backgroundColor: '{colors.background}'
    textColor: '{colors.text}'
  sidebar:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.secondary}'
    borderColor: '{colors.border}'
    width: 240px
  nav-item:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.secondary}'
    borderRadius: '{rounded.md}'
    paddingX: '{spacing.sm}'
    paddingY: '{spacing.sm}'
    typography: '{typography.label}'
  nav-item-active:
    backgroundColor: '{colors.neutral}'
    textColor: '{colors.primary}'
    borderRadius: '{rounded.md}'
    typography: '{typography.label}'
  filter-bar:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    borderColor: '{colors.border}'
    height: 56px
    paddingX: '{spacing.lg}'
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.on-primary}'
    borderRadius: '{rounded.md}'
    paddingX: '{spacing.md}'
    paddingY: '{spacing.sm}'
    typography: '{typography.label}'
  button-secondary:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    borderColor: '{colors.border-strong}'
    borderRadius: '{rounded.md}'
    paddingX: '{spacing.md}'
    paddingY: '{spacing.sm}'
    typography: '{typography.label}'
  button-ghost:
    backgroundColor: '{colors.background}'
    textColor: '{colors.primary}'
    borderRadius: '{rounded.md}'
    paddingX: '{spacing.sm}'
    paddingY: '{spacing.sm}'
    typography: '{typography.label}'
  button-destructive:
    backgroundColor: '{colors.error}'
    textColor: '{colors.on-primary}'
    borderRadius: '{rounded.md}'
    paddingX: '{spacing.md}'
    paddingY: '{spacing.sm}'
    typography: '{typography.label}'
  input:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    borderColor: '{colors.border-strong}'
    borderRadius: '{rounded.md}'
    paddingX: '{spacing.sm}'
    paddingY: '{spacing.sm}'
    typography: '{typography.body-sm}'
  focus-ring:
    borderColor: '{colors.primary}'
    width: 2px
    offset: 2px
  card:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    borderColor: '{colors.border}'
    borderRadius: '{rounded.lg}'
    padding: '{spacing.md}'
  kpi-tile:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    borderColor: '{colors.border}'
    borderRadius: '{rounded.lg}'
    padding: '{spacing.md}'
    typography: '{typography.kpi-value}'
  kpi-delta-up:
    textColor: '{colors.success}'
    typography: '{typography.caption}'
  kpi-delta-down:
    textColor: '{colors.error}'
    typography: '{typography.caption}'
  kpi-delta-none:
    textColor: '{colors.secondary}'
    typography: '{typography.caption}'
  chart-panel:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.secondary}'
    borderColor: '{colors.border}'
    borderRadius: '{rounded.lg}'
    padding: '{spacing.md}'
    typography: '{typography.caption}'
  chart-series-youtube:
    backgroundColor: '{colors.platform-youtube}'
  chart-series-instagram:
    backgroundColor: '{colors.platform-instagram}'
  chart-series-facebook:
    backgroundColor: '{colors.platform-facebook}'
  chart-series-tiktok:
    backgroundColor: '{colors.platform-tiktok}'
  chart-series-linkedin:
    backgroundColor: '{colors.platform-linkedin}'
  chart-series-current-period:
    backgroundColor: '{colors.primary}'
  chart-series-previous-period:
    backgroundColor: '{colors.tertiary}'
  heatmap-cell:
    backgroundColor: '{colors.neutral}'
    textColor: '{colors.text}'
    borderRadius: '{rounded.sm}'
  platform-chip:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    borderColor: '{colors.border}'
    borderRadius: '{rounded.full}'
    paddingX: '{spacing.sm}'
    paddingY: '{spacing.xs}'
    typography: '{typography.caption}'
  data-table-header:
    backgroundColor: '{colors.neutral}'
    textColor: '{colors.secondary}'
    typography: '{typography.label}'
    paddingX: '{spacing.sm}'
    paddingY: '{spacing.sm}'
  data-table-row:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    borderColor: '{colors.border}'
    typography: '{typography.table-num}'
    paddingX: '{spacing.sm}'
    paddingY: '{spacing.sm}'
  badge-success:
    backgroundColor: '{colors.success-soft}'
    textColor: '{colors.success-strong}'
    borderRadius: '{rounded.full}'
    typography: '{typography.caption}'
  badge-warning:
    backgroundColor: '{colors.warning-soft}'
    textColor: '{colors.warning-strong}'
    borderRadius: '{rounded.full}'
    typography: '{typography.caption}'
  badge-error:
    backgroundColor: '{colors.error-soft}'
    textColor: '{colors.error-strong}'
    borderRadius: '{rounded.full}'
    typography: '{typography.caption}'
  badge-info:
    backgroundColor: '{colors.info-soft}'
    textColor: '{colors.info-strong}'
    borderRadius: '{rounded.full}'
    typography: '{typography.caption}'
  inline-warning:
    textColor: '{colors.warning}'
    typography: '{typography.body-sm}'
  drawer:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    borderColor: '{colors.border}'
    width: 420px
    padding: '{spacing.lg}'
  modal:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    borderRadius: '{rounded.lg}'
    padding: '{spacing.lg}'
  tooltip:
    backgroundColor: '{colors.text}'
    textColor: '{colors.surface}'
    borderRadius: '{rounded.sm}'
    paddingX: '{spacing.sm}'
    paddingY: '{spacing.xs}'
    typography: '{typography.caption}'
  toast:
    backgroundColor: '{colors.text}'
    textColor: '{colors.surface}'
    borderRadius: '{rounded.md}'
    padding: '{spacing.md}'
    typography: '{typography.body-sm}'
  skeleton:
    backgroundColor: '{colors.neutral}'
    borderRadius: '{rounded.sm}'
  empty-state:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.secondary}'
    padding: '{spacing.xl}'
    typography: '{typography.body-md}'
  link:
    textColor: '{colors.primary}'
    typography: '{typography.body-sm}'
  app-shell-dark:
    backgroundColor: '{colors.background-dark}'
    textColor: '{colors.text-dark}'
  card-dark:
    backgroundColor: '{colors.surface-dark}'
    textColor: '{colors.text-dark}'
    borderColor: '{colors.border-dark}'
    borderRadius: '{rounded.lg}'
  text-muted-dark:
    backgroundColor: '{colors.surface-dark}'
    textColor: '{colors.secondary-dark}'
  nav-item-active-dark:
    backgroundColor: '{colors.neutral-dark}'
    textColor: '{colors.primary-dark}'
    borderRadius: '{rounded.md}'
  button-primary-dark:
    backgroundColor: '{colors.primary-dark}'
    textColor: '{colors.on-primary-dark}'
    borderRadius: '{rounded.md}'
  input-dark:
    backgroundColor: '{colors.surface-dark}'
    textColor: '{colors.text-dark}'
    borderColor: '{colors.border-strong-dark}'
    borderRadius: '{rounded.md}'
  status-success-dark:
    backgroundColor: '{colors.neutral-dark}'
    textColor: '{colors.success-dark}'
  status-warning-dark:
    backgroundColor: '{colors.neutral-dark}'
    textColor: '{colors.warning-dark}'
  status-error-dark:
    backgroundColor: '{colors.neutral-dark}'
    textColor: '{colors.error-dark}'
  chart-series-previous-period-dark:
    backgroundColor: '{colors.tertiary-dark}'
  chart-series-youtube-dark:
    backgroundColor: '{colors.platform-youtube-dark}'
  chart-series-instagram-dark:
    backgroundColor: '{colors.platform-instagram-dark}'
  chart-series-facebook-dark:
    backgroundColor: '{colors.platform-facebook-dark}'
  chart-series-tiktok-dark:
    backgroundColor: '{colors.platform-tiktok-dark}'
  chart-series-linkedin-dark:
    backgroundColor: '{colors.platform-linkedin-dark}'
---

## Overview

**Calm instrument panel.** Content Pulse is read, not browsed: one person checks how five platforms are doing, compares periods and acts on alerts. The interface behaves like a precise instrument, with quiet neutral chrome, numbers that line up, and color spent only where it carries meaning (a platform, a status, an interaction).

The mood is analytical and steady. On first paint the user should see the frame (sidebar, filter bar) and the numbers, with no flash of the wrong theme and no shifting layout. Density is high but legible: KPI tiles, charts and tables share one grid, one radius family and one type scale, so each page reads as part of the same tool.

Inputs that informed this system: `.context/business/business-model.md` (single user, private by construction), `.context/PRD/executive-summary.md` and `.context/PRD/user-personas.md` (a solo operator reading data, desktop first, keyboard friendly), and the owner spec `.context/jitso-e2e/e2e-design.md` §1.4 and §1.6 (WCAG AA in both themes, no request leaves the device, system fonts only). Generated through `/design-system` Path E (LLM-authored); no catalog brand was used.

### Theming

Light is the base token set. Every token with a `-dark` suffix is its dark-theme counterpart, and a component with a `-dark` suffix is the dark rendering of the component without it. The theme setting is light, dark or system; the chosen theme is applied before first paint so the page never flashes.

### Screen fidelity for this run (spec-only divergence)

This run has no mockups and commissions none (conductor decision, round 1 brief). The fidelity reference for every screen is the `DESIGN.md` tokens plus the live UI (Critical Rule #14, LIVE-UI-FIRST), and each story file in `.context/backlog/` carries its own screen spec (its row of the owner spec's route table plus layout notes).

- **Divergence D-RUN-1, spec-only build for all screens.** Every UI story (CP-1, CP-3 to CP-13) is built from its screen spec and these tokens, with no mockup. Ratified by the conductor for the whole run (brief of round 1, `decisions.tsv`, `decision_authority.product: decide`). No `.context/design/master-design-plan.md` exists, so `/sprint-development` treats each story as covered by this divergence, not as missing a screen row.
- Consequence: the first screen built for a pattern (the KPI tile, the data table, the drawer) becomes the live reference the later stories reuse. A later story that wants a different pattern records it as its own divergence instead of drifting.

## Colors

The palette is cool neutrals with one indigo for interaction, a separate categorical set for the five platforms, and three status colors. All pairs below were measured against WCAG 2.x (text 4.5:1, data marks and UI component outlines 3:1).

- **Primary (#3730A3):** deep indigo, the single driver of interaction: primary buttons, the active nav item, links, the focus ring, the current-period series. 9.9:1 on surface. Indigo sits apart from every platform hue, so interaction never reads as data.
- **On-primary (#FFFFFF):** text on primary fills.
- **Secondary (#475569):** slate for secondary text, captions, axis labels and table headers. 7.6:1 on surface, 6.2:1 on neutral.
- **Tertiary (#0E7490):** deep cyan for the previous-period comparison series and informational emphasis. 5.4:1 on surface.
- **Neutral (#E2E8F0):** subtle fills: table header, active nav background, skeletons, the low end of the heatmap.
- **Background (#F4F6FA):** the app canvas behind cards; cool and slightly darker than surface so cards lift without heavy shadows.
- **Surface (#FFFFFF):** cards, panels, the sidebar, the filter bar, drawers and modals.
- **Text (#0F172A):** near-black slate for body text and numbers. 17.9:1 on surface.
- **Border (#CBD5E1):** dividers and card outlines (decorative, no contrast requirement).
- **Border-strong (#64748B):** outlines of inputs, selects and secondary buttons, which must reach 3:1 (4.8:1 on surface).
- **Success (#15803D), Warning (#B45309), Error (#B91C1C):** status text and positive or negative deltas. Each reaches AA as text on surface. Their soft and strong pairs (`success-soft` with `success-strong`, and so on, plus `info-soft` with `info-strong`) build badges at 8:1 or more.
- **Platform set:** YouTube `#DC2626` (red), Instagram `#C026D3` (fuchsia), Facebook `#2563EB` (blue), TikTok `#0D9488` (teal), LinkedIn `#7C3AED` (violet). Five distinct hues for series, chips and legends, each at least 3:1 on surface. They are evocative, not brand-exact, and no platform logo is used.
- **Dark set:** background `#0B1120`, surface `#111827`, neutral `#1F2937`, text `#E5E7EB` (14.3:1 on surface), secondary `#94A3B8` (6.9:1), primary `#A5B4FC` with `#1E1B4B` on it (8.0:1), tertiary `#67E8F9`, border `#334155`, border-strong `#64748B` (3.7:1), status `#4ADE80`, `#FBBF24`, `#F87171`, and lighter platform hues (`#F87171`, `#E879F9`, `#60A5FA`, `#2DD4BF`, `#A78BFA`), each 6:1 or more on dark surface.

## Typography

One family, the system sans-serif stack: `ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`, plus the system monospace stack for ids and code-like values. No web font is downloaded: the owner spec forbids any request off the device, and system fonts paint instantly with no layout shift.

- **h1 (1.5rem, 600):** page title, one per page.
- **h2 (1.125rem, 600):** section titles inside a page.
- **h3 (1rem, 600):** card and panel titles.
- **kpi-value (1.75rem, 600, tabular figures):** the big number on a KPI tile.
- **body-md (1rem):** running text, empty states, descriptions.
- **body-sm (0.875rem):** dense UI text: inputs, drawer metadata, secondary lines.
- **table-num (0.875rem, tabular figures):** table cells, so numbers align by digit.
- **label (0.875rem, 500):** buttons, nav items, form labels, table headers.
- **caption (0.75rem):** chart axes, legends, deltas, chips and badges.
- **mono (0.8125rem):** post ids and raw values in the post detail.

Every number that sits in a column or changes in place (tiles, tables, tooltips) uses tabular figures so it does not jitter.

## Layout

Base unit 4px with a mostly doubling scale: `xs` 4px, `sm` 8px, `md` 16px, `lg` 24px, `xl` 32px, `2xl` 48px.

- **Frame:** a fixed sidebar (240px, collapsing to a 64px icon rail below 1024px and to an off-canvas menu below 768px), a sticky filter bar (56px) at the top of the content area, and the page content below it.
- **Content:** max width 1440px, gutters `lg` (24px) from 1024px up and `md` (16px) below, a 12-column grid with `md` gaps.
- **Breakpoints:** sm 640px, md 768px, lg 1024px, xl 1280px.
- **KPI row:** six tiles; 2 per row below 768px, 3 per row from 768px, 6 per row from 1280px.
- **Charts:** full-width time charts span 12 columns; secondary charts (donut, splits) span 4 to 6 columns from 1024px and 12 below.
- **Tables:** full width, horizontal scroll inside the table container only, never on the page.

## Elevation & Depth

Depth comes mainly from the background/surface contrast and 1px borders; shadows are reserved for layers that float.

- **Level 0:** cards and panels, border only, no shadow.
- **Level 1 (sm, `0 1px 2px rgb(15 23 42 / 0.06)`):** sticky filter bar when the page scrolls.
- **Level 2 (md, `0 4px 12px rgb(15 23 42 / 0.10)`):** popovers, menus, date picker, tooltips.
- **Level 3 (lg, `0 12px 32px rgb(15 23 42 / 0.16)`):** drawers and modals, over a scrim of `text` at 40 % opacity.
- **z-index layers:** base 0, sticky filter bar 10, sidebar 20, popover 100, drawer and modal 1000, toast 10000.

In the dark theme shadows are near invisible, so floating layers also get a `border-dark` outline.

## Shapes

- `sm` (4px): heatmap cells, skeleton blocks, tooltips.
- `md` (6px): buttons, inputs, selects, nav items.
- `lg` (10px): cards, KPI tiles, chart panels, modals.
- `full`: platform chips, status badges, avatars (generated SVG).

Drawers are square on the edge they attach to.

## Components

Each component references tokens only. States apply to every interactive component.

| State | Rule |
|---|---|
| default | as specified in the frontmatter |
| hover | fill shifts one step toward `neutral` (secondary, ghost, nav) or darkens primary by about 8 % |
| active / pressed | as hover, plus a 1px inset |
| focus-visible | `focus-ring`: 2px `primary` outline, 2px offset, on every focusable element, never removed |
| disabled | 50 % opacity, no pointer events, still readable text |
| selected | `nav-item-active` for navigation; checkmark plus `primary` text for options |

- **Buttons:** `button-primary` for the one main action of a view (Save rule, Export CSV), `button-secondary` for the rest, `button-ghost` for low-emphasis actions in toolbars, `button-destructive` only for "Reset all local data" and rule deletion, always behind a confirmation modal. Sizes: sm (32px high), md (36px), lg (40px); touch targets at least 44px on narrow viewports.
- **Inputs and selects:** `input`; the date range control and the platform multi-select in the filter bar use it too.
- **Filter bar:** date range presets (7, 30, 90, 365 days, custom) and the platform multi-select, left aligned; the page-level actions (Export CSV) right aligned.
- **Card, chart panel, KPI tile:** the KPI tile shows label (caption, secondary), value (`kpi-value`), delta (`kpi-delta-up`, `kpi-delta-down`, or `kpi-delta-none` reading "no comparison") with an arrow icon and the comparison window in words, and a sparkline in `primary`.
- **Charts:** series use `chart-series-<platform>` in platform mode, and `chart-series-current-period` against `chart-series-previous-period` (dashed) in period mode. Every chart has a legend with text labels and an accessible text alternative (a summary or a data table).
- **Platform chip:** `platform-chip` with a dot in the platform color and the platform name as text.
- **Data table:** `data-table-header` and `data-table-row`; numeric columns right aligned; sortable headers carry `aria-sort`.
- **Badges:** `badge-error` for high severity, `badge-warning` for medium, `badge-info` for low, `badge-success` for positive confirmations; each has a text label and an icon.
- **Drawer, modal:** focus moves in on open, is trapped while open and returns to the trigger on close; Escape closes.
- **Feedback:** `toast` for confirmations (settings saved, CSV exported), `skeleton` while a view computes, `empty-state` with the filters to loosen, `inline-warning` for a clamped range or a field error.
- **Dark renderings:** `app-shell-dark`, `card-dark`, `text-muted-dark`, `nav-item-active-dark`, `button-primary-dark`, `input-dark`, `status-*-dark` and `chart-series-*-dark` map the components above to the dark set.

## Do's and Don'ts

### Do

- Do spend `primary` on interaction only: buttons, links, focus, active nav, the current-period series.
- Do pair every platform color with the platform name (chip text, legend, axis), so color is never the only cue.
- Do pair every status color with an icon and a word (High, Medium, Low; up, down, no comparison).
- Do use tabular figures for every number in a tile, table or tooltip.
- Do keep body copy at 16px; 14px is for dense UI text (tables, inputs, metadata) and 12px for captions only.
- Do keep a visible focus ring on every focusable element in both themes.
- Do meet WCAG AA in both themes: 4.5:1 for text, 3:1 for data marks and component outlines. The pairs listed under Colors were measured.
- Do render empty, loading and error states for every widget, not a blank box.

### Don't

- Don't load a web font, an icon font, a remote image or any asset from another host; use the system stacks and local SVG.
- Don't use a platform color for chrome (buttons, nav, focus) or `primary` for a data series other than the current period.
- Don't use `warning` and the YouTube red or `error` side by side as data series; status colors are for status only.
- Don't use the `lg` shadow outside drawers and modals.
- Don't use platform logos or brand marks; the platform name is the identifier.
- Don't add a second accent hue or a gradient; the system reads as one instrument.
- Don't drift toward stock dashboard templates (purple gradients, glassmorphism, neon on black).

### Validation

`npx @google/design.md lint DESIGN.md` was not run: the linter is not installed locally and fetching it from the npm registry is outside this run's no-network rule. Lint deferred. Contrast was checked locally instead for every text, badge, mark and outline pair named above (all pass AA).
