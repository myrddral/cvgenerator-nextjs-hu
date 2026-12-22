<!-- BEGIN:nextjs-agent-rules -->

# Next.js: ALWAYS read docs before coding

Before any Next.js work, find and read the relevant doc in `node_modules/next/dist/docs/`. Your training data is outdated — the docs are the source of truth.

<!-- END:nextjs-agent-rules -->
<!-- BEGIN:convex-agent-rules -->

## This is NOT the Convex you know

<!-- prettier-ignore -->
This version of Convex may differ from your training data: APIs, conventions and
recommended components may all have changed. Before writing any Convex code,
read `node_modules/convex/docs/what-to-use-when.md` first, then the relevant
guide in `node_modules/convex/docs/`. They match the installed version.

`node_modules/convex/docs/index.md` lists every page.

`npx convex dev` adds this block back if it's removed, so commit it with your
work.

<!-- To turn this off, run npx convex ai-files disable. -->
<!-- END:convex-agent-rules -->

# Project Automation Rules & Standards

## Autonomous Execution Rules

- **Continuous Work**: Keep working on the task without pausing to report minor status updates. Only stop if:
  1. A command/test fails for an unexplainable reason that requires human intervention.
  2. An action would be destructive (e.g., deleting untracked databases or external resources).
  3. A skill requires approval before building (e.g., the `brainstorming` design approval gate, small changes included).
- **Finish Line Standard**: A task is only complete when all parts of the initial goal are fulfilled, all legacy/deprecated code replaced by the task is removed, and all test suites pass.
- **Mid-Run Follow-ups**: Read any user follow-up messages appended during a run at the next available step without aborting or restarting the active workflow.

## Prompting & Communication Standards

- **Direct Output**: Eliminate filler preambles ("I will now...", "Thinking carefully..."). State actions and results directly.
- **Explicit Negative Constraints**: When designing UI or architecture, strictly avoid unrequested defaults (e.g., ban monospace labels, numbered sections, or pill-shaped buttons).
- **Run Summary Structure**: End every completed run that changed files with exactly three distinct headings (answer simple questions directly):
  - `### Blocked on Me` (Action items or decisions required from the user up front)
  - `### Changed` (Concise summary of code, files, or configurations modified)
  - `### Found` (Key insights, bug root causes, or architectural discoveries)

## Context & Memory Management (`task.md`)

- **Task Tracking**: For any task spanning more than 3 steps or 10 minutes, maintain a `task.md` file in the project root.
- **State Preservation**: Update `task.md` after completing major sub-tasks to ensure progress and pending work survive Claude Code context compactions.

## Sub-Agent Delegation Rules

These rules assume an Opus parent. Route workers by task shape, not file count. Do not spawn a worker for a grep, a few file reads, or sequential edits that share state.

- **Keep on Opus**: architecture, databases/Convex/auth/CSP, cross-cutting types, merges with conflicting edits, and any step that needs this conversation’s full context or the user is asking for a code review.
- **Haiku**: parallel, closed-contract work — search, classify, extract, summarize, map files/routes, or mechanical per-file edits with an exact spec. Fast and cheap; weak at open-ended agentic coding, judgment, and instruction following unless the prompt is tight. Keep each worker prompt well under 100k tokens (pricing jumps above that), don't rely on compaction. Ban long-horizon coding and “figure out the design.”
- **Sonnet**: well-scoped implementation slices with a written spec (goal, files in/out, constraints, done checks). Strong everyday coding and tool use; close to Opus on bounded tasks, weaker on long-horizon judgment. Prompt it to finish the spec only — no extra tests/docs/refactors, no nested reviewer agents.
- **Dispatch**: one worker per independent workstream, in parallel. Pass isolated context, output format, evidence required, and stop conditions. Do not dump the parent transcript.
- **Verify before apply**: treat worker output as claims. Check paths, diffs, and commands against the repo; apply cross-cutting edits yourself.

## Generic rules

- Use Bun as package manager. Refer to package.json for scripts, readily available tools, etc.
- The project uses oxfmt and oxlint instead of prettier and eslint for code formatting and linting.
- Centralize reusable API types shared by server and client, define props types as interfaces above layouts, pages, and components, and when you touch a type, check for duplicates and redundancies to improve cohesion and clarity.
- Middleware file is named `proxy.ts` (not the conventional `middleware.ts`)

## Plan Mode

- Make the plan extremely concise. Sacrifice grammar for the sake of concision
- At the end of each plan, give me a list of unresolved questions to answer, if any

## Next.js Conventions

- Files with `'use server'` directive must only export async functions — never re-export types from them
- Public env vars need the `NEXT_PUBLIC_` prefix; check before assuming a variable is available client-side
