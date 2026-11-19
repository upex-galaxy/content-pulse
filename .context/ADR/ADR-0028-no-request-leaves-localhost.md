# ADR-0028 — No runtime request leaves the local host

- **Status:** Accepted
- **Date:** 2026-11-19
- **Deciders:** product owner spec (`.context/jitso-e2e/e2e-design.md` §1.1, §1.4 "Network" row, §1.6 item 7), conductor approval, decisions.tsv, product decide (`decision_authority.product: decide`)
- **Tags:** privacy, security, assets, cross-cutting-invariant
- **Supersedes:** —
- **Superseded by:** —

---

## Context

The owner spec forbids any request to a host other than the local one at runtime, and excludes every third-party integration. Common defaults break this silently: `next/font/google` downloads fonts from Google at build time, remote avatars or thumbnails load from a CDN, analytics snippets phone home. Every feature can introduce such a request, so the rule must bind all of them.

## Decision

We will ship only local assets: the system font stacks of `DESIGN.md`, local SVG icons (lucide) and generated SVG avatars, no remote image, no web font, no analytics, no error tracking, no CDN script. No dependency may fetch at runtime. The rule is verified by a browser network log per route and a source scan for remote URLs, `next/font/google` and remote images.

Invariant: a change that adds a request to any non-local host is a defect, whatever the feature.

## Consequences

- **Positive:** the app works offline and leaks nothing; no consent or privacy notice is needed; no build-time network for fonts.
- **Negative / trade-offs:** no brand fonts, no platform logos from the web, no thumbnails of real posts; every library must be checked for runtime fetches before it is added.
- **Neutral / follow-ups:** CP-13 carries the verification; the quality round runs the network log and the source scan.

## Alternatives considered

- **Self-hosted web font through `next/font/local`** — allowed by the spec but not chosen: the system stack has no file to ship and no swap shift; a later ADR can add a local font if the identity needs one.
- **Allow a CDN for the chart library** — rejected: a remote script request breaks the invariant.

## References

- `.context/SRS/non-functional-specs.md` NFR-S1
- `.context/SRS/functional-specs.md` FR-025
- `DESIGN.md` §Typography, §Do's and Don'ts
- `.context/backlog/CP-13-not-found-page.md`
