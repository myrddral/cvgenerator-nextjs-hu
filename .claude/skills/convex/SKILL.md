---
name: convex
description:
  Routes general Convex requests to the right project skill. Use when the user
  asks which Convex skill to use or gives an underspecified Convex app task.
---

# Convex

Use this as the routing skill for Convex work in this repo.

If a more specific Convex skill clearly matches the request, use that instead.

## Start Here

Read `node_modules/convex/docs/what-to-use-when.md`, then the relevant guide in
`node_modules/convex/docs/`. They match the installed version.

## Route to the Right Skill

If this session lists a more specific Convex skill that matches the goal, use
it. Otherwise work from the bundled docs.

## When Not to Use

- The user has already named a more specific Convex workflow
- Another Convex skill obviously fits the request better
