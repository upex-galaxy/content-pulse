# JITSO end-to-end test: Content Pulse

Design only. Nothing here touched Orca, a real project or a paid session. The `measured` rows come from free checks in a throwaway git repo in the session scratch dir (build validation, brief dry runs, the JITSO adoption verbs against copies of the Dev files). Evidence labels follow `JITSO-TEST-LOG.md`: `read` (from a file, a `--help` or source), `predicted` (not seen), `measured` (seen in real output).

Date of the design: 2026-11-19. JITSO v0.1.1, Orca 1.4.257, Claude Code 2.1.328.

## 0. Decisions at a glance

| Question | Decision | Why |
|---|---|---|
| Project name | `content-pulse` ("Content Pulse: an agentic content creation orchestrator and content automator") | kebab-case, content themed, free folder (`read`: no `content-pulse*` under `~/Desktop/projects/`) |
| Folder | `/Users/ely/Desktop/projects/content-pulse` | owner asked for a folder under `projects/` |
| Orca registration | `orca repo add --path /Users/ely/Desktop/projects/content-pulse --json` (kind git, the default) | writing workers need Orca worktrees, and a folder workspace does not make them (`read`: `orca skills get orca-cli`) |
| Install path | `bunx create-agentic-dev@latest content-pulse --project-key CP` from a shell with no TTY, so it runs `bun setup` non-interactive | the scaffold path the Dev README recommends for a new project; non-interactive skips the GitHub and Jira phases (`read`: `cli/install.ts` lines 1798 and 2743) |
| Product | MVP social content monitor for YouTube, Instagram, Facebook, TikTok and LinkedIn on deterministic mock data | owner's spec |
| Stack | Next.js App Router, TypeScript, Tailwind, shadcn, lucide, bun (the Dev `stack:` defaults), with database, hosting and CI set to `none` | same stack as the Dev boilerplate, minus what the owner excluded |
| Tracker | none. A local backlog under `.context/backlog/` | no Jira credentials can be minted with nobody present, and the owner excluded integrations |
| Git | local only: no remote, base is local `main`, the conductor merges locally, no PRs | non-interactive setup creates no remote; a push would be an outward action |
| Product authority | `decision_authority.product: decide` | with `escalate`, every product call would travel up to the superconductor |
| Top conductor | `--mode fleet` under Run R0 that the superconductor creates and binds | its questions reach the superconductor's mailbox, never a person |
| Conductor's own workers | a child Run R1 that the conductor creates; workers launch with `--run R1 --parent <conductor launch id>` | with `--run R0`, worker questions would land in the superconductor's inbox instead of the conductor's |
| Nesting | depth 1 conductor, depth 2 workers, one deliberate depth 3 branch (a quality operator with two leaf workers) | the run must measure nesting past depth 2; a fallback keeps it optional |
| Max live workers | 4 under the conductor (the conductor itself is not counted) | owner profile; the Dev profile ships 3, so SETUP sets 4 |
| AskUserQuestion | three layers: the PreToolUse hook (main guard), `permissions.deny`, and the fleet rules in every brief | `run.sh` starts Claude with `--setting-sources project` (`read`: `internal/harness/claude/claude.go`), so the project `.claude/settings.json` is the file that counts |
| Build `tools` lists | omitted on conductor and worker builds; set only on the two subagent builds | `--tools=<list>` replaces the built-in tool set, and a list missing `Skill` or the subagent tool breaks every Dev workflow skill |
| Budgets | none | owner set no spend cap; a card budget tells a session to stop near it |
| Cleanup | a rule in `.agents/instructions/agent-project.md`, then a `clean` script the bootstrap worker adds | the Dev `package.json` has no `clean` script (`read`), and `rm -rf` is denied in its settings |

## 1. Product spec

### 1.1 What it is

Content Pulse is a single-user dashboard that monitors published and scheduled content on five platforms. Every number comes from a deterministic mock data engine that runs in the browser. There is no database, no login, no server API, and no request to any host outside `localhost`.

### 1.2 Pages

| Route | Page | Contents |
|---|---|---|
| `/` | Overview | KPI tiles (followers, reach, impressions, engagement rate, views, posts published) with period-over-period delta and sparkline; reach-over-time chart split by platform; top 5 posts; platform share donut; latest 5 alerts |
| `/platforms/[platform]` | Platform view (5 static params: youtube, instagram, facebook, tiktok, linkedin) | the same frame with the platform's own metrics: YouTube watch hours, average view duration, subscribers, Shorts against long-form; Instagram reach, saves, Reels plays, story exits; Facebook reactions, shares, link clicks, page likes; TikTok completion rate, average watch time, shares; LinkedIn impressions, CTR, clicks, follower industry and seniority |
| `/calendar` | Content calendar | month, week and agenda views; published, scheduled and draft posts as chips colored by platform; filter by platform and status; a click opens the post detail drawer |
| `/posts` | Post performance | table of every post in range with sort, column filters, text search, column visibility, pagination or row virtualization, export of the current view to CSV |
| `/posts/[id]` | Post detail | lifetime metrics, daily curve for the first 30 days, comparison with the account median, tags and campaign |
| `/audience` | Audience insights | follower growth, age and gender split, top countries and cities, device split, active-hours heatmap (7 by 24) |
| `/alerts` | Alerts | alert feed (read, unread, severity), rules editor (metric, platform or all, above, below or change percent, threshold, window, enabled); rules and read state persist in `localStorage` |
| `/compare` | Compare | 2 to 4 series side by side: platform against platform, or one period against the previous one; same metric picker as the overview |
| `/settings` | Settings | theme (light, dark, system), default date range, enabled platforms, number format, week start, compact numbers, alert defaults, export settings as JSON, reset all local data |
| any other | 404 | a page with a way back |

Global parts: sidebar navigation, a top filter bar (date range presets 7, 30, 90, 365 days and custom; platform multi-select) kept in the URL search params so a view can be shared, a theme toggle with no flash on load, and CSV export on every table.

### 1.3 Mock data model

The engine lives in `src/adapters/mock-data/` (GUARD adapters layer) and is pure TypeScript with a seeded PRNG (mulberry32 or equal) and one fixed seed, so every load and every test sees the same data.

| Entity | Fields |
|---|---|
| `Platform` | `youtube`, `instagram`, `facebook`, `tiktok`, `linkedin` |
| `Account` | id, platform, handle, display name, avatar (generated SVG, no external image) |
| `Post` | id, platform, accountId, title, format (video, short, reel, carousel, image, text, story, live), status (published, scheduled, draft), publishedAt or scheduledAt, durationSec, tags, campaign |
| `PostTotals` | per post lifetime impressions, reach, views, likes, comments, shares, saves, clicks, watchTimeSec, completionRate, followersGained |
| `PostCurve` | per post daily values for the first 30 days, computed on demand from the totals with a decay curve, never stored |
| `AccountDaily` | per platform per day for 365 days: followers, followersGained, profileVisits, reach, impressions |
| `AudienceSnapshot` | per platform: age buckets, gender, top 10 countries, top 10 cities, device split, active hours 7 by 24 |
| `AlertRule` | id, metric, platform or all, condition, threshold, window days, enabled |
| `Alert` | id, ruleId, triggeredAt, severity, message, postId when it applies, read |
| `Settings` | the fields of the settings page, with a schema version so a stored object from an older build is migrated or reset |

Size: about 2,000 posts over 365 days and 1,825 `AccountDaily` rows. Per-day post curves are derived, never stored, so no route ships a large JSON file.

### 1.4 Performance budget (localhost, production build)

Measured on `bun run build` then `bun run start` on `http://localhost:3000`.

| Metric | Budget | How it is measured |
|---|---|---|
| First Load JS of each route | at most 200 KB gzip; shared chunk at most 110 KB | the route table `next build` prints |
| Lighthouse desktop on `/`, `/posts`, `/calendar` | Performance 90 or more, Accessibility 95 or more, Best Practices 95 or more | `bunx lighthouse` against the production server when Chrome is present; otherwise recorded as not measured, with the build table as the evidence |
| CLS | 0.05 or less | Lighthouse, or a browser check of the layout with the theme script in place |
| Filter or sort of the posts table | under 100 ms for 2,000 rows | a benchmark script over the pure selectors, reported in the QA report (not a unit-test gate, timing tests are flaky) |
| Mock data generation at first load | under 50 ms | the same benchmark script |
| Network | zero requests to any host but `localhost` at runtime | a browser network log, plus a source scan for `http` URLs, `next/font/google` and remote images |

Fonts come from `next/font/local` or the system stack: `next/font/google` downloads from Google at build time, which the owner's no-integration rule excludes.

### 1.5 Quality gates

Script names come from `stack.scripts` in `.agents/project.yaml` and are read from `package.json` at run time.

| Gate | Command | When |
|---|---|---|
| Lint | `bun run lint:check` | every worker before it reports, the conductor after each merge |
| Types | `bun run types:check` | same |
| Unit tests | `bun run test` (the runner `/unit-testing` picks, recorded in `stack.test_runner`) | same |
| Build | `bun run build` | the conductor after each merge, every worker that touched a route |
| Boilerplate checks | `bun run repo:check` and `bun run guard:manifest:check` | the conductor at the end of each round |
| Route smoke | each route returns 200 from the production server | the QA worker and the conductor's final check |
| Browser evidence | `/playwright-cli` named sessions on the dev server | per UI story when `playwright-cli` is on PATH; otherwise HTTP probes, and the gap goes in the report |

### 1.6 Definition of done

1. Every page of 1.2 exists and renders mock data in light and dark themes.
2. All gates of 1.5 are green on the final local `main`.
3. The performance budget of 1.4 is met, or each miss is written down with its measured value.
4. Settings, alert rules and alert read state survive a reload; reset clears them.
5. CSV export of every table produces RFC 4180 output (quotes, commas and newlines escaped), covered by unit tests.
6. Keyboard navigation reaches every control, focus is visible, contrast is WCAG AA in both themes.
7. No runtime request leaves `localhost`.
8. `README.md` says how to run it: `bun install`, `bun run dev` (dev on port 3000), `bun run build && bun run start` (production on port 3000).
9. The workspace is clean (section 4.7), every worker is closed, every worker worktree is removed, `jitso reap` lists no unlogged worker.

## 2. Bending the Dev boilerplate to this product

The Dev skills assume Jira, Supabase, GitHub and Vercel. Each row says what this run does instead. The conductor brief and `agent-project.md` carry the same rows so every session reads them.

| Dev assumption | Source (`read`) | This run |
|---|---|---|
| The story lives in Jira; `/product-management` seeds the backlog | `sprint-development` Pre-requisites, `product-management` description | local stories in `.context/backlog/<KEY>-<n>-<slug>.md` with INVEST notes and Gherkin AC, keyed `CP-<n>`. Tracker transitions, DTU comments and assignee moves are skipped and logged as `tracker: none` |
| `/project-bootstrap` needs capability `db` and writes tables, RLS, OpenAPI, bearer auth | `project-bootstrap` B6 to B10, `requires_capabilities: [library-docs, db]` | only `/design-system` then the frontend phase. Backend setup, Supabase types, OpenAPI, Scalar and bearer auth are out of scope. A missing `db` capability is expected, not a stop |
| MCP servers `supabase` and `n8n` | `.mcp.json` | not in `jitso.yaml`, so no build loads them; Critical Rule #9 would stop a worker on their missing credentials |
| Push to `origin`, open a PR, verify against `origin/<base>` | `agent-orchestration` conductor cycle section 2, `git-flow-master` | no remote. The worktree SHA is checked against local `main`. Workers commit on their branch and never push. The conductor merges with `git merge --no-ff` into local `main` |
| Stage 4 staging deploy and Stage 5 production deploy | `sprint-development` | skipped. "Deployed" means merged into local `main` with all gates green |
| Product calls escalate to a person | `decision_authority.product: escalate` | `decide`: a decision subagent rules, the ruling goes to the decision log |
| A top-level conductor runs the SPD sweep with the question tool | Dev `AGENTS.md` SPD rule | the conductor is a launched session; it sends every pending item to its launcher (section 5) |
| `--setting-sources project` | `internal/harness/claude/claude.go` | launched sessions get no user-level hooks or plugins: no Engram memory and no RTK in the fleet (`predicted`). Recorded, not blocking |

## 3. Fleet design

### 3.1 Topology

```
superconductor S0 (owner's session, QA boilerplate) ── Run R0 (created and bound by S0)
  └─ cp-conductor C  (depth 1, fleet, primary checkout of content-pulse) ── Run R1 (created by C)
       ├─ round 1: cp-foundation      foundation        (worktree wt-foundation)
       ├─ round 2: cp-builder         bootstrap         (worktree wt-bootstrap)
       ├─ round 3: cp-feature x4      overview, platforms, posts, calendar   (one worktree each)
       ├─ round 4: cp-feature x4      audience, alerts, compare, settings    (one worktree each)
       ├─ round 5: cp-operator Q      quality (depth 2, same checkout, read-only) ── Run R2 (created by Q)
       │             ├─ cp-reviewer   review   (depth 3, read-only)
       │             └─ cp-qa-perf    qa-perf  (depth 3, worktree wt-qa-perf for test and script files)
       └─ round 6: cp-feature x1..4   fix-<cluster> (one worktree each, at most 3 fix loops)
```

Every arrow is `jitso launch --mode fleet`. Questions and final reports go up one level only: a leaf asks its launcher, the launcher decides or relays.

### 3.2 Rounds

| Round | Workers (live) | Writes | Depends on | Integration |
|---|---|---|---|---|
| 1 | `foundation` (1) | `.context/` (Constitution lite, PRD, SRS lite, glossary), `DESIGN.md`, `.context/backlog/` with about 12 stories and AC, `.context/dev-roadmap.md` | nothing | C reads the docs, approves the plan gates the skills hand it, merges |
| 2 | `bootstrap` (1) | the Next.js app shell: GUARD layout, theme from `DESIGN.md`, dark mode without flash, sidebar, filter bar, all routes as stubs, the mock data engine and its selectors, shared UI kit (KPI tile, chart wrapper, data table, drawer, empty and error states), storage wrapper, CSV utility, test runner, `clean` script, `README.md`, `stack:` refresh with `agents:setup --stack --non-interactive` | round 1 | C merges, runs every gate, regenerates `guard-manifest.json` |
| 3 | `overview`, `platforms`, `posts`, `calendar` (4) | each only `src/features/<module>/` and its own route files | round 2 | merged one at a time in the order listed, gates after each |
| 4 | `audience`, `alerts`, `compare`, `settings` (4) | same rule | round 2 (and the shared kit) | same, in the order listed |
| 5 | `quality` operator, then `review` and `qa-perf` under it (3 live) | review report; QA tests, the benchmark script and the QA report | round 4 | Q consolidates the findings into clusters and reports to C |
| 6 | `fix-<cluster>` (up to 4) | the files the cluster names | round 5 | merged in order; a cluster that fails 3 loops is reported `BLOCKED` |
| close | none | none | all | C runs the DoD check, cleanup, `jitso reap --run R1`, reports to S0 |

The chart library and any other dependency are the conductor's calls inside the round 2 brief, judged against the bundle budget. Feature workers do not add dependencies: a need for one is an `ask` to C, and C adds it on `main` between rounds (one writer for `package.json` and `bun.lock`).

### 3.3 Worktrees and provisioning

- C creates each writing worker's worktree just before the launch: `orca worktree create --repo id:<repoId> --name <module> --base-branch main --setup run --json </dev/null` (no `--agent`, so the JITSO guard does not deny it; `predicted`, the provider file lists it as open).
- `--setup run` runs the Dev `orca.yaml` setup hook, `bun run worktree:provision` (copies the gitignored inputs, runs `bun install` and `bun run agents:compat`).
- C verifies the worktree HEAD equals the SHA of local `main` and reads back `node_modules/.bin/next` (after round 2) before the launch.
- The launch passes the worktree as `--worktree id:<repoId>::<abs path>` or `path:<abs path>`.
- The quality operator works in the primary checkout and writes only its own report file. The reviewer is read-only.

### 3.4 What only the conductor does

Merging into `main`; dependency changes; regenerating whole-repo files (`guard-manifest.json`, `.agents/skills/REGISTRY.md` if a skill changed, `bun.lock`); the `stack:` block; the decision log; the orchestration log; closing workers and removing worktrees; the final report.

### 3.5 Files the conductor keeps

Scope dir: `<primary>/.session/orchestration/content-pulse-e2e/`, seeded from `/Users/ely/.agents/skills/agent-orchestration/templates/`.

| File | Holds |
|---|---|
| `run.md`, `roster.md`, `launch.txt`, `claims.md` | the doctrine files; roster rows carry the launch id, dispatch id, Task id or `null`, terminal handle, worktree, build, depth, status |
| `decisions.tsv` | one row per decision (`ts`, `phase`, `decision`, `why`, `evidence`, `result`), product rulings included |
| `orchestration-log.md` | every JITSO or Orca event worth recording, one row each: time, launch id, depth, command, expected, observed, label `measured`, status `OK`, `ODDITY` or `ERROR`, the fallback taken |
| `reports/<label>.md` | written by each worker |
| `kickoff.md`, `learnings.md`, `skill-improvements.md` | handoff and harvest |

### 3.6 Report back to the superconductor

- On any `ERROR` or `ODDITY` that changed the plan: one `orca orchestration send --to run:<R0> --type escalation` with a pointer to the log row. Nothing on a schedule, no heartbeats.
- At the end: `worker_done` through `send --type worker_done --outcome succeeded|failed --report-path <final report>` with the Task and Dispatch ids of its own preamble.
- The final report is `<scope>/reports/final.md`: counts first (rounds closed, workers launched by build and depth, merged, blocked), the DoD checklist with evidence per line, the performance table with measured values, the orchestration findings table (each row labelled and statused like `JITSO-TEST-LOG.md`), the cost per launch from each `footer.txt`, the cleanup result, and what was not verified.

### 3.7 What the superconductor does while it runs

- Ends its turn after the launch; Orca wakes it on mail.
- Each time C ends a turn to wait for its workers, S0 may receive a `stopReason` escalation (`predicted` from the guide's escalation semantics). Before acting on one, S0 runs `orca orchestration worker-list --run <R1> --json`. While R1 has live workers, it never stops, retries or releases C.
- Answers C's `ask` from this design and the owner's spec. It never asks the owner; a call it cannot settle from the record it decides and logs.
- Appends each finding to `.session/JITSO-TEST-LOG.md` in the QA boilerplate (its own log).

## 4. Cleanup rule

Text for `.agents/instructions/agent-project.md` (file `files/agent-project-overlay.md` in this folder, appended by SETUP step 13). Summary:

1. Build caches out of git are disposable: `.next/`, `node_modules/.cache/`, `coverage/`, `test-results/`, `playwright-report/`, `*.tsbuildinfo`, `.turbo/`, root `*.log`, `tmp/`.
2. Delete them with `bun run clean` once round 2 has added it; until then with the `bun -e` line in the overlay. Never `rm -rf` (the project settings deny it).
3. Each worker runs the cleanup in its worktree before it reports. The conductor runs it on the primary after each round and at the end.
4. One package manager: `bun install` only, never `npm`, `pnpm` or `yarn`, never a global install from a worker.
5. Every dev server a session starts is stopped by its PID before the report; never `pkill`. Every `/playwright-cli` session is closed (`playwright-cli list` shows none).
6. Logs and scratch go to the session scratch dir under `$TMPDIR`, never the repo tree.
7. A worker worktree is removed in the turn that closes the worker, after the orphan audit (that also deletes its `node_modules`).
8. At the end, `git status --porcelain` on `main` shows nothing, `git worktree list` shows only the primary, and the final report gives `du -sh` of the project before and after cleanup.

## 5. Blocking AskUserQuestion

Owner's order: nobody calls `AskUserQuestion`. Three layers, in order of strength.

### 5.1 PreToolUse hook (main guard)

`.agents/hooks/deny-human-questions.mjs` (source in `files/deny-human-questions.mjs`). It reads the hook input, ignores parse errors, and always answers deny with a reason that redirects the session:

```json
{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"AskUserQuestion is disabled in this project: nobody is at the keyboard. Send the question to the session that launched you with orca orchestration ask, then end your turn. With no launcher, decide by the decision protocol, log it as DECIDED and continue."}}
```

Hooks run in every permission mode, `--dangerously-skip-permissions` included (`predicted`, measured by SETUP probe P1).

### 5.2 `permissions.deny`

`"AskUserQuestion"`, plus `"EnterPlanMode"` so no session enters plan mode, whose `ExitPlanMode` waits for a person. Whether deny rules still apply under `--dangerously-skip-permissions` is `predicted`, so the hook carries the weight.

### 5.3 Rules in every brief

JITSO appends the fleet rule ("never ask a human, send questions to your launcher") to every `brief.md`. The conductor brief adds that it is a launched session and that the SPD sweep does not apply to it. `jitso.yaml` lists no `AskUserQuestion` in `tools`, so no subagent build can name it.

### 5.4 The exact JSON and how it sits next to JITSO's hooks

`jitso setup hook --yes` registers three groups with handler `jitso hook guard` (`read`: `docs/architecture.md` section 6): `PreToolUse` matcher `Bash`, `PreToolUse` matcher `mcp__.*orca.*__.*`, and `SessionEnd` with no matcher. Claude Code runs every group whose matcher matches, so a fourth group with matcher `AskUserQuestion` never overlaps them: the JITSO groups never match that tool name, and ours never matches `Bash` or an orca MCP tool.

SETUP order, `measured` in a scratch git repo with the Dev `.claude/settings.json`: `jitso setup hook --yes` refuses the untouched Dev file (exit 3, "not laid out the way jitso writes JSON ... nothing written"). So `files/merge-settings.mjs` runs first: it adds our group and deny entries and re-saves the file with a 2-space indent. Then `setup hook` writes its three groups (exit 0) and keeps ours; a second merge is a no-op. `jitso doctor` then printed `ok hooks` and `18 ok, 0 warn, 0 fail`. The resulting groups, in file order, are below (other keys of the Dev file omitted):

```json
{
  "permissions": {
    "deny": ["AskUserQuestion", "EnterPlanMode"]
  },
  "hooks": {
    "PreToolUse": [
      { "matcher": "AskUserQuestion", "hooks": [{ "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR/.agents/hooks/deny-human-questions.mjs\"", "timeout": 5 }] },
      { "matcher": "Bash", "hooks": [{ "type": "command", "command": "jitso hook guard" }] },
      { "matcher": "mcp__.*orca.*__.*", "hooks": [{ "type": "command", "command": "jitso hook guard" }] }
    ],
    "SessionEnd": [
      { "hooks": [{ "type": "command", "command": "jitso hook guard" }] }
    ]
  }
}
```

This is the `measured` scratch result; SETUP step 9 reads the real file back. The Dev file's own `UserPromptSubmit`, `SessionStart` and `PostToolUse` groups stay as they are. Fed an `AskUserQuestion` call, `jitso hook guard` printed nothing and exited 0 (`measured`), so only our group denies that tool.

## 6. Build catalog

All files in `builds/` are `status: draft`; SETUP drafts, validates and saves them (subagents first). Model ids and efforts come from `jitso.yaml`.

| Build | Tier | Model, effort | Skills first | Subagents | Requires | Used for |
|---|---|---|---|---|---|---|
| `cp-explorer` | subagent | haiku 5.5, low | (none allowed) | | | read-only lookups |
| `cp-verifier` | subagent | haiku 5.5, low | | | | runs the gates, reports pass or fail |
| `cp-conductor` | conductor | opus 5.5, high | jitso, orca-orchestration, agentic-dev-core, git-flow-master | explorer, verifier | `parent_run` | top conductor |
| `cp-operator` | conductor | sonnet 5.5, high | jitso, orca-orchestration, agentic-dev-core | explorer | `parent_run`, `module` | the depth 2 quality operator |
| `cp-foundation` | worker | opus 5.5, high | project-foundation, design-system, agentic-dev-core | explorer | `module` | round 1 |
| `cp-builder` | worker | opus 5.5, high | project-bootstrap, design-system, unit-testing, git-flow-master | explorer, verifier | `module` | round 2 (architecture, so the profile's opus override applies) |
| `cp-feature` | worker | sonnet 5.5, medium | sprint-development, unit-testing, git-flow-master | explorer, verifier | `module` | rounds 3, 4 and 6 |
| `cp-reviewer` | worker | opus 5.5, high | pr-review-lead, agentic-dev-core | explorer | `module` | depth 3 cold review |
| `cp-qa-perf` | worker | sonnet 5.5, high | sprint-development, unit-testing | explorer, verifier | `module` | depth 3 QA and performance |
| `cp-probe` | worker | haiku 5.5, low | | | | SETUP probe P1 only; stays a draft |

SETUP appends to `skills_first` of `cp-builder`, `cp-feature` and `cp-qa-perf` the community skills `bun setup` installed into `.agents/skills/` (the design set the Dev skills name: `frontend-design`, `shadcn`, `tailwind-css-patterns`, `playwright-cli`), only those that exist, and adds them to `jitso.yaml` first.

## 7. Risks and fallbacks

Ordered by what is likely to break first. Each fallback keeps the run going without a person.

| # | Risk | Status | Fallback |
|---|---|---|---|
| 1 | `run-create` from a dispatched session (C creating R1, Q creating R2), and `ask --to run:<parent>` after binding a child Run. Nesting past depth 2 is unmeasured | `predicted` | If C cannot create or bind R1: C does the parallel work with its own Agent subagents in separate worktrees, logs `ERROR` and escalates once to S0. Never launch C's workers into R0. If only Q's R2 fails: Q does review and QA itself with subagents, and the depth 3 finding goes in the log |
| 2 | Trust dialog in the brand-new folder and in every new worktree | `predicted` (detector reads `trust` and `No, exit`) | On `the trust dialog of terminal <h> did not clear in 10 s`, read the screen (`orca terminal read --terminal <h> --screen --json`); if the dialog shows, send raw Enter (`orca terminal send --terminal <h> --enter`), then readiness checks |
| 3 | The folder check on `worktreeId` (`untrusted folder ...; the terminal was closed`) | `predicted` | Launch once more with `--worktree path:<pwd -P path>`; if Orca reports no `::` path, launch into the primary checkout and use same-checkout ownership lists for that round (topologies section 1, row 3) |
| 4 | `terminal wait --for tui-idle` behaves other than assumed (90 s timeout, exit 3 `did not reach`) | `predicted` | One retry after reading the screen; a second failure makes C do that unit with a subagent and log it |
| 5 | The `worker-start` receipt has no Task id: the registry gets `task: null` and a warning | `predicted` | Take the dispatch id from `worker-list --run <run> --json` and key the roster on it |
| 6 | The deny rule is ignored under bypass mode | `predicted` | The hook still denies; P1 measures both |
| 7 | A session falls back to a prose question to a person after the tool is denied | `predicted` | The brief and `agent-project.md` say where questions go; C treats a worker parked on a prose question as stalled and sends it the answer through `send` |
| 8 | `providers/jitso.md` of the user skill still shows `--task` in the fleet line; v0.1.1 rejects it | `read` (doc drift, J16 class) | The conductor brief gives the right line; the log records the drift |
| 9 | Dev `orca-orchestration` knows no JITSO and tells the conductor to use `worker-start` | `read` | The brief overrides the launch verb; the guard denies `worker-start` anyway |
| 10 | `sprint-development` fast-fails without a tracker ticket | `read` | Briefs name the local story file as the ticket and mark tracker steps `tracker: none` |
| 11 | `project-bootstrap` stops on the missing `db` capability | `read` | The brief says the backend phase is out of scope and `db` absence is expected; its own table says "skip the dependent step, do the rest, report" |
| 12 | `stopReason` escalations to S0 while C waits | `predicted` | S0 checks `worker-list --run <R1>` and does nothing while workers are live |
| 13 | Parallel feature workers collide on shared files (nav, `package.json`, `guard-manifest.json`) | design | round 2 creates every route and nav entry; workers own only their module; C regenerates generated files |
| 14 | `jitso close` leaves a terminal listed (exit 3) | `predicted` | run `jitso close` again; then close by handle with `orca terminal close --terminal <h>`; never a worktree-wide close |
| 15 | Lighthouse or Chrome absent | `predicted` | the build table and the benchmark script stand as evidence; the gap is reported |
| 16 | No Engram and no RTK inside fleet sessions because of `--setting-sources project` | `predicted` | none needed; the log records it |
| 18 | Orca auto-releases a finished worker's terminal (the guide: "finished workers close on their own unless kept open"), and JITSO's `worker-start --terminal` passes no `--keep-open`, so `jitso close` may find no screen and write no `footer.txt` (the cost record) | `predicted` | S0 runs `worker-keep-open` on C's dispatch right after the launch; C and Q do the same for each worker they launch; P1 checks whether the probe's terminal outlived its report |
| 19 | `jitso install skill --scope project` exits 3 in a Dev checkout: `.claude/skills` is already a link to `.agents/skills`, so `.claude/skills/jitso` "exists and is not a link" | `measured` (scratch) | accept that one message: the files are written and `jitso doctor` reports `ok skill-project` |
| 20 | `jitso setup hook` refuses the untouched Dev `.claude/settings.json` layout (exit 3, nothing written) | `measured` (scratch) | re-save it with a 2-space indent first (`merge-settings.mjs`), then `setup hook` exits 0 |
| 21 | `repo:check` red at baseline because of JITSO setup artifacts (the installed skill, the `AGENTS.md` block over the 20 KiB L0 target) | `predicted` | SETUP step 11 settles the baseline before round 1 and records any accepted exclusion in `agent-project.md` |
| 17 | Context exhaustion in C over six rounds | `predicted` | C writes `kickoff.md` after every round; on low context it uses `/session-handoff` through a `jitso launch` of a fresh `cp-conductor` with `--parent` set, and reports the handoff to S0 |

## 8. What this run measures for JITSO

Mapped to the open questions of `B1-RUNBOOK-GO.md`.

| Open question | Where it gets measured |
|---|---|
| Folder Orca reports in `terminal create` for a git worktree | every launch, first one in P1 |
| `tui-idle` behaviour | every launch; P1 records the seconds |
| Trust dialog text and whether the launcher answers it | P1 (new folder), round 1 (first worktree) |
| Sessions read and respect the rules at the end of `brief.md` | P1 asks; every worker shows it |
| Shape of the `worker-start` receipt | P1 and every fleet launch (`task` in the registry) |
| `jitso reap` reading the `terminal` key | after every round |
| `jitso close` on a real terminal | every close |
| Nesting at depth 2 and 3 | rounds 1 to 5 |
| AskUserQuestion block under bypass | P1 |
