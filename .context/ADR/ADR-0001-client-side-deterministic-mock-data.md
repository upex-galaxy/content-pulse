# ADR-0001 — All data comes from a client-side, deterministic mock data engine

- **Status:** Accepted
- **Date:** 2026-11-19
- **Deciders:** product owner spec (`.context/jitso-e2e/e2e-design.md` §1.1, §1.3), conductor approval, decisions.tsv, product decide (`decision_authority.product: decide`)
- **Tags:** data-access, mock-data, determinism, cross-cutting-invariant
- **Supersedes:** —
- **Superseded by:** —

---

## Context

Content Pulse monitors content on five social platforms, but the MVP may not connect to any platform, database or server (owner spec §0 and §1.1). Every page still needs realistic, stable numbers: about 2,000 posts over 365 days, 1,825 account-daily rows, audience snapshots and alerts. Tests and the performance budget (generation under 50 ms, filter or sort under 100 ms, `.context/SRS/non-functional-specs.md` NFR-P5, NFR-P6) need the same data on every run.

## Decision

We will generate all product data in the browser with one pure TypeScript engine in `src/adapters/mock-data/` (GUARD adapters layer), seeded by a fixed seed through a deterministic PRNG (mulberry32 or equal). The engine uses a fixed **reference date** as "today"; no code path reads the system clock to decide which data exists. Post curves and alerts are derived on demand from stored totals and rules, never stored.

Invariant: every feature reads data only through the engine's selectors; no feature generates, fetches or hardcodes its own numbers.

## Consequences

- **Positive:** identical data on every load and in every test; no network, no secrets, no server; selectors are pure and unit-testable; swapping in a real data source later means replacing one adapter.
- **Negative / trade-offs:** the data never changes, so "today" in the app is the reference date, not the real date; scheduled posts are "in the future" only relative to that date. The whole dataset lives in browser memory, which caps its size. Numbers are plausible, not real, so the MVP validates the experience, not insights.
- **Neutral / follow-ups:** the reference date and seed are constants owned by CP-2; changing either changes every number and every snapshot test.

## Alternatives considered

- **Static JSON fixtures shipped with the app** — rejected: a 2,000-post dataset with curves would blow the per-route JS budget (NFR-P1) and still need derivation code.
- **A mock API route on the local server** — rejected: adds a server API the owner spec excludes, and network latency the budget does not need.
- **Random data seeded by the clock** — rejected: tests and shared links would see different numbers.

## References

- `.context/SRS/architecture-specs.md` §2, §4
- `.context/SRS/functional-specs.md` FR-004, FR-005, FR-006
- `.context/backlog/CP-2-mock-data-engine.md`
