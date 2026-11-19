# Content Pulse: business model (Constitution, lite)

> Phase 1 of `/project-foundation`. Source of every claim: the owner's product spec, `.context/jitso-e2e/e2e-design.md` §0 and §1 (decided, not reopened here). Anything the spec does not settle is marked `[PLACEHOLDER]` and listed as an open TODO, never filled with invented figures (F2, F6).
>
> Vendor-agnostic on purpose (F5): no framework, hosting or storage vendor appears here. Tool choices live in `.context/SRS/architecture-specs.md`.

## Problem statement

A person who publishes on five social platforms (YouTube, Instagram, Facebook, TikTok, LinkedIn) has five separate analytics surfaces, each with its own metric names, time windows and export formats. Answering a simple question such as "what worked this month, across everything I post?" means opening five tools, lining up five date ranges by hand and reconciling metrics that are named differently on each platform.

The same person also plans content ahead: posts are published, scheduled or still drafts. That plan lives in yet another place, apart from the performance numbers, so the link between "what I am about to publish" and "what has worked before" is made in the person's head.

Content Pulse puts published and scheduled content from all five platforms in one place, with one vocabulary of metrics, one date range and one filter. The long-form name of the product is "Content Pulse: an agentic content creation orchestrator and content automator"; this MVP is the monitoring part of that vision only (evidence: owner spec §0, row "Product").

## MVP shape

- Single user, single device. No login, no accounts, no server.
- Every number comes from a deterministic mock data engine that runs on the device, so every load shows the same data (owner spec §1.1, §1.3).
- Nothing leaves the device: no request to any host other than the local one (owner spec §1.1, §1.6 item 7).

## Business Model Canvas

| Block | Content | Evidence |
|---|---|---|
| **Customer segments** | One person who publishes on several of the five supported platforms and monitors them alone: an individual creator or a social media manager working solo. | owner spec §1.1 ("single-user dashboard that monitors published and scheduled content on five platforms") |
| **Value propositions** | One cross-platform view of performance with a shared metric vocabulary; a calendar of published, scheduled and draft posts next to the numbers; rule-based alerts on metric changes; shareable views through the address bar; private by construction, since no data leaves the device. | owner spec §1.2, §1.6 |
| **Channels** | `[PLACEHOLDER]` The spec defines no distribution channel. The MVP runs on the local machine (`bun run dev`, `bun run start`). | owner spec §1.6 item 8 |
| **Customer relationships** | Self-serve. No account, no onboarding service. | owner spec §1.1 (no login) |
| **Revenue streams** | `[PLACEHOLDER]` The spec sets no revenue model. The MVP earns nothing and validates the product hypotheses below. | none supplied |
| **Key resources** | The mock data engine (the stand-in for platform data), the design system (`DESIGN.md`), the local backlog. | owner spec §1.3 |
| **Key activities** | Turning raw platform metrics into comparable, explainable numbers; keeping every page fast on a large post history (about 2,000 posts over 365 days). | owner spec §1.3, §1.4 |
| **Key partners** | None in the MVP. Real platform data sources are out of scope. | owner spec §0, row "Product" |
| **Cost structure** | `[PLACEHOLDER]` No operating cost in the MVP: nothing is hosted and no third-party service is used. | owner spec §0 (hosting and CI `none`) |

## MVP hypotheses

Each hypothesis is a claim to validate, not a finding. The MVP runs on mock data, so it validates the experience, not real-world numbers.

1. **H1, one view beats five.** A single overview with one date range and one platform filter answers "what is working across my platforms?" in one screen, without visiting each platform's own analytics.
2. **H2, shared vocabulary.** Normalizing metric names across platforms (reach, impressions, views, engagements, engagement rate) makes platforms comparable side by side without the user translating terms in their head.
3. **H3, rules over watching.** User-defined alert rules (metric, platform, condition, threshold, window) catch notable changes so the user does not need to check every page every day.

## Open TODOs

- `[PLACEHOLDER]` Revenue model, channels and cost structure: the owner spec sets none.
- `[PLACEHOLDER]` Evidence that the target segment has the problem (interviews, usage data): none supplied.
