# Content Pulse: PRD executive summary

> Phase 2 of `/project-foundation`. Inputs: `.context/business/business-model.md`, `.context/business/market-context.md`, and the owner spec `.context/jitso-e2e/e2e-design.md` §1 (the decided product). The PRD answers what and why; how lives in `.context/SRS/` (F3).

## 1. Problem statement

A person publishing on YouTube, Instagram, Facebook, TikTok and LinkedIn reads five analytics surfaces with five vocabularies and five date pickers, and keeps the content plan somewhere else again. Comparing platforms or periods means manual reconciliation, so the questions that matter ("what worked this month?", "which platform is growing?", "did anything spike?") take many steps or go unanswered (evidence: `business-model.md`, problem statement, derived from owner spec §1.1).

## 2. Solution overview

Content Pulse is a single-user dashboard that monitors published and scheduled content on five platforms, driven by a deterministic mock data engine on the device (owner spec §1.1):

- **Overview and platform views**: KPI tiles with period-over-period deltas and sparklines, reach over time by platform, top posts, platform share, latest alerts; one view per platform with that platform's own metrics.
- **Content performance**: a sortable, filterable, searchable table of every post in range with CSV export, and a post detail page with lifetime metrics, the first-30-days curve and a comparison with the account median.
- **Planning**: a content calendar (month, week, agenda) of published, scheduled and draft posts.
- **Audience, compare, alerts**: audience insights with an active-hours heatmap; 2 to 4 series compared side by side; rule-based alerts with a persistent read state.
- **One global filter, kept in the address bar**: a date range and a platform selection that survive navigation and can be shared as a link.

## 3. Success metrics

The MVP runs on mock data with one user, so adoption and business KPIs cannot be measured yet. Its success metrics are the product's own quality bar, all taken from the owner spec (§1.4, §1.6):

| # | KPI | Target | How it is measured |
|---|---|---|---|
| K1 | Page coverage | every page of the route table renders mock data in light and dark themes | route smoke (each route returns 200) plus a browser check |
| K2 | Load weight | First Load JS at most 200 KB gzip per route, shared chunk at most 110 KB | the route table of the production build |
| K3 | Lab quality on `/`, `/posts`, `/calendar` | Lighthouse desktop Performance 90+, Accessibility 95+, Best Practices 95+, CLS 0.05 or less | Lighthouse against the production server, or recorded as not measured |
| K4 | Responsiveness | filtering or sorting 2,000 posts under 100 ms; mock data generation under 50 ms | a benchmark over the pure selectors |
| K5 | Privacy | zero runtime requests to any host but the local one | browser network log plus a source scan |
| K6 | Persistence | settings, alert rules and alert read state survive a reload; reset clears them | browser check plus unit tests |

`[PLACEHOLDER]` Adoption, engagement and business KPIs (for example weekly active use, time to answer "what worked"): no baseline and no real users in the MVP.

## 4. Target users

One persona (detail in `user-personas.md`):

| Persona | Short description | Main pain point |
|---|---|---|
| **Sam, the solo content operator** | Publishes and plans content alone on several of the five platforms. | Five analytics tools with five vocabularies; no single answer to "what is working". |
