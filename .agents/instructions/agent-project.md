---
id: project
title: "Project instructions"
load_when: "anything specific to this project: its own rules, conventions, exceptions and its reading of shared doctrine"
triggers: []
paths: []
---

# Project instructions

> Section `project` of the project instructions: the project-owned overlay. Every other file in `.agents/instructions/` is shared doctrine that `bun sync` keeps in step with the boilerplate; this one holds what is true only for this repository, and no sync ever touches it. A rule here may narrow a shared rule for this project and must say which one; it never silently contradicts a Critical Rule.

<!-- Add one `##` heading per topic. Name the source of truth for any value that changes (Critical Rule #17); keep values themselves in `.agents/project.yaml` or the tracker. -->

## Git Strategy (this repository)

None recorded yet. `git-flow-master` reads the strategy and its policy from the `git_strategy:` block of `.agents/project.yaml`; an exception this project accepts on purpose (a host rule it bypasses, a divergence it keeps) is written here, with its reason, by the people who decided it.

## Project context skills

The `<aspect>-context` skills this project created (`/project-context context-skill`), one row each. The prompt hook routes a prompt that matches a row's Triggers to that skill's `SKILL.md`, and `bun run docs:check` counts a skill listed here as rostered. This file survives `bun sync`, so a row here keeps routing after every update; the shared skills section does not. Triggers are backticked, case-insensitive regexes separated by commas; write a `|` inside one as `\|`.

<!-- project-skills:start -->
| Skill | Load when | Triggers | Loaded by |
| --- | --- | --- | --- |
<!-- project-skills:end -->

## Autonomous run overlay (content-pulse)

This project is built by a JITSO fleet with nobody at the keyboard. These rules narrow shared doctrine for this repository only.

- **Nobody answers questions.** Every session here is launched by another session. Never use `AskUserQuestion`, plan mode or a numbered list addressed to a person; the project settings deny the tool and a hook redirects it. Send questions, errors and blockers to your launcher with `orca orchestration ask`, then end your turn. Narrows the SPD rule of `agentic-dev-core`: the end-of-turn sweep does not run in this project.
- **No tracker.** `issue_tracker` is null. Stories are local files under `.context/backlog/`, keyed `CP-<n>`. Skip every tracker transition, DTU comment and assignee move and write `tracker: none` where a skill expects one. Narrows `sprint-development` Pre-requisites and `product-management`.
- **No database, no API, no accounts.** `stack.database.engine` is `none`. The backend phase of `project-bootstrap`, Supabase types, OpenAPI, Scalar and bearer auth are out of scope, and a missing `db` capability is expected, not a stop. Narrows `project-bootstrap` B6 to B10.
- **Nothing leaves localhost.** No third-party service, no remote image, no `next/font/google`, no analytics.
- **No remote.** Never push. The base branch is local `main`; check a new worktree's HEAD against `git rev-parse main`. Only the conductor merges into `main`. Stages 4 and 5 of `sprint-development` are skipped.
- **Product calls are decided, not escalated** (`decision_authority.product: decide`).

## Workspace hygiene (cleanup rule)

The Dev `package.json` ships no `clean` script, so this rule is the source until the bootstrap round adds `bun run clean`.

1. Disposable paths outside git: `.next/`, `node_modules/.cache/`, `coverage/`, `test-results/`, `playwright-report/`, `*.tsbuildinfo` at the root, `.turbo/`, root `*.log`, `tmp/`.
2. Delete them with `bun run clean` once it exists. Before that, from the checkout root:
   `bun -e "const fs=require('fs');for(const p of ['.next','node_modules/.cache','coverage','test-results','playwright-report','.turbo','tmp','tsconfig.tsbuildinfo'])fs.rmSync(p,{recursive:true,force:true});for(const f of fs.readdirSync('.'))if(f.endsWith('.log'))fs.rmSync(f,{force:true})"`
   Never `rm -rf`: the project settings deny it.
3. Every worker runs the cleanup in its own worktree before it reports. The conductor runs it on the primary checkout after each round and before its final report.
4. One package manager: `bun install` only. Never `npm`, `pnpm` or `yarn`, never a global install from a worker.
5. Stop every dev server you started by its PID before you report; never `pkill`. Close every `playwright-cli` session (`playwright-cli list` shows none).
6. Logs and scratch files go to the session scratch dir under `$TMPDIR`, never the repo tree.
7. A worker worktree is removed in the turn that closes its worker, after the orphan audit; removing it also removes its `node_modules`.
8. At the end, `git status --porcelain` on `main` prints nothing and `git worktree list` shows only the primary checkout.

Accepted setup baseline: 5 boilerplate self-tests fail on this project's own configuration, not on product code: four in "the Claude hook groups merge additively" (they read `.claude/settings.json`, which now carries the JITSO guard and the question-blocking groups) and "validation and drift > a value outside its set and a null where null is no answer are both reported" in `cli/lib/stack-descriptor.test.ts` (it expects `hosting: vercel`; this project has no hosting). The round gate counts any OTHER failing test; nobody edits these five tests or the two files they read to make them pass.

Accepted setup baseline, second line: `bun run repo:check` fails only in its `docs:check` step, on dead links inside community skills (`resend-cli`, `accessibility`, `seo`, `react-hook-form`, `zod`, as listed in `.agents/skills/REGISTRY.md`) and on `jitso` and `resend-cli` missing from `.agents/instructions/agent-skills-and-mcps.md`. The round gate is `lint:check`, `types:check`, `test` (minus the five tests above), `build` and `skills:check`; `docs:check` counts only for links inside product code or project docs.
