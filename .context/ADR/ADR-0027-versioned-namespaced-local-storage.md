# ADR-0027 — Local data goes through one namespaced, schema-versioned storage wrapper

- **Status:** Accepted
- **Date:** 2026-11-19
- **Deciders:** product owner spec (`.context/jitso-e2e/e2e-design.md` §1.2 `/alerts` and `/settings`, §1.3 `Settings`, §1.6 item 4), conductor approval, decisions.tsv, product decide (`decision_authority.product: decide`)
- **Tags:** persistence, data-access, cross-cutting-invariant
- **Supersedes:** —
- **Superseded by:** —

---

## Context

Three kinds of user data must survive a reload: settings, alert rules and alert read state. There is no server, so they live in the browser's local storage. The owner spec requires a schema version on settings "so a stored object from an older build is migrated or reset", and a settings action that resets all local data. Several features read and write these objects (shell theme, calendar week start, alerts, settings), so one inconsistent writer would corrupt the others.

## Decision

We will read and write local data only through one wrapper in `src/platform/storage/` (L1 platform; the round 2 build placed it there because it touches only browser storage, not an outside service). Every key lives under the namespace `content-pulse:`; every stored object carries a schema version. On load, an older version is migrated; an unknown version or unreadable JSON is replaced by defaults. When local storage is unavailable, the app runs on in-memory defaults and tells the user once. "Reset all local data" removes every key in the namespace and nothing else.

Invariant: no feature calls `localStorage` directly. The one exception is the no-flash theme script in the root layout, which must run before the app loads; it only reads the theme field of the settings key and falls back to `system`.

## Consequences

- **Positive:** one place for migration and validation; reset is complete by construction; corrupt data never breaks a page.
- **Negative / trade-offs:** every schema change needs a migration or accepts a reset of that object; data is per browser and per device, with no sync; the theme script duplicates a small part of the settings parsing.
- **Neutral / follow-ups:** CP-3 owns the wrapper and the `Settings` defaults; CP-10 and CP-12 build on it.

## Alternatives considered

- **Direct `localStorage` calls per feature** — rejected: no shared versioning, and reset could miss keys.
- **IndexedDB** — rejected: asynchronous access complicates the no-flash theme read, and the data is a few kilobytes.
- **Cookies** — rejected: sent with every request to the local server for no reason, and size-limited.

## References

- `.context/SRS/functional-specs.md` FR-009, FR-021, FR-022
- `.context/backlog/CP-3-shared-ui-kit.md`, `.context/backlog/CP-12-settings.md`
