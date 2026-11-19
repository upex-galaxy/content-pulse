# ADR-0026 — The global filter lives in the URL search params

- **Status:** Accepted
- **Date:** 2026-11-19
- **Deciders:** product owner spec (`.context/jitso-e2e/e2e-design.md` §1.2, "Global parts"), conductor approval, decisions.tsv, product decide (`decision_authority.product: decide`)
- **Tags:** state-management, routing, cross-cutting-invariant
- **Supersedes:** —
- **Superseded by:** —

---

## Context

Every data page reads the same filter: a date range (presets 7, 30, 90, 365 days, or custom) and a platform multi-select. The owner spec requires the filter to be "kept in the URL search params so a view can be shared". Nine pages and the shell depend on how that state is read and written, so changing the mechanism later touches every feature.

## Decision

We will keep the global filter only in the URL search params: `range` (`7d` | `30d` | `90d` | `365d` | `custom`), `from` and `to` (`YYYY-MM-DD`, with `custom` only) and `platforms` (comma-separated). One parser in the platform layer reads it; absent values take the settings defaults (default range, enabled platforms); invalid values fall back to the defaults and the URL is rewritten to the valid form; custom ranges are clamped to the dataset window; at least one platform stays selected. Navigation links carry the current params.

Invariant: no feature keeps its own copy of the range or platform selection in component state, a global store or storage. Page-local view state that should be shareable (calendar `view` and `date`, compare `mode`, `series`, `metric`) follows the same rule.

## Consequences

- **Positive:** any view is shareable and reload-safe; back and forward work; one parser to test; no global store to keep in sync.
- **Negative / trade-offs:** every filter change is a navigation, so pages must re-render cheaply (memoized selectors); search params make routes dynamic, so pages cannot be fully static HTML with data baked in; hand-edited URLs must be handled defensively.
- **Neutral / follow-ups:** the settings default range and enabled platforms feed the parser (CP-12 depends on this contract).

## Alternatives considered

- **A client-side global store (context or a state library)** — rejected: views would not be shareable and would reset on reload.
- **Local storage for the last filter** — rejected: shared links would open with the receiver's own filter, not the sender's.

## References

- `.context/SRS/functional-specs.md` FR-002
- `.context/backlog/CP-1-app-shell.md`
