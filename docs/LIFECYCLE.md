# Lifecycle evidence

## Project statement
**Problem:** when a person has many unfinished tasks, deciding where to start can itself become work.

**Audience:** anyone who wants a lightweight private way to externalize tasks and choose one manageable action.

**Promise:** add actions with importance, effort, time, and optional due dates; get one explainable suggestion; finish or remove items. The app works offline and stores data in browser local storage.

**Boundaries:** no account, sync, server-side data, notifications, collaboration, or AI-generated advice. Task content stays in the browser. The ranking is a transparent heuristic and users can ignore it.

## Stage record

### 1. Understand
The friction is not lack of another large productivity system; it is the moment of choosing a starting point. That points to a small capture-and-select loop with low setup cost. Success means a new user can capture work, understand why an item might be a good start, and mark it finished without creating an account.

### 2. Plan
Build a static HTML/CSS/JavaScript app with no runtime dependencies. Split pure normalization, persistence, and ranking into `src/core.js`; keep DOM and interaction wiring in `src/app.js`. Add node:test coverage for normalization, ranking, urgency, and storage recovery. Keep scope to add, recommend, complete, delete, and clear completed tasks.

Ranking: importance contributes 8/18/30 points; shorter estimates get a small bounded bonus; effort costs 0/7/14; due today or overdue adds 18. A stable ID hash breaks close ties. Completed tasks are excluded. All weights are intentionally easy to inspect and tune.

### 3. Build
Implemented the responsive interface, keyboard-accessible form and controls, live status announcements, local storage, deterministic ranking, a loopback-only Node static server, and dependency-free tests. Added a command-based assistant for adding, suggesting, completing, removing, listing, and clearing actions. Ambiguous title matches ask for clarification. Assistant commands run in the browser without calling an external model or sending task data away. GitHub Actions runs tests on pushes and pull requests.

### 4. Test
`npm test` runs eight Node built-in tests covering task normalization, ranking, urgency, storage recovery, assistant command parsing, add/complete/remove actions, ambiguity handling, and list/next/clear behavior. All eight pass.

### 5. Review
See `REVIEW.md` for final code/UX review, verification results, and known limitations.

### 6. Document
The README covers use, setup, privacy, storage, tests, and project layout. `AGENTS.md` documents repository-specific rules. This evidence file records decisions and stages; `RELEASE.md` gives release setup.

### 7. Ship
Live app: https://ashisrout1.github.io/one-clear-step/. Runnable release: download/extract the `one-clear-step-v1.0.0.zip` bundle, run `node serve.mjs`, and open `http://127.0.0.1:4173`. No package install is needed. Node.js 20+ is required. Source and commit history are public at https://github.com/AshisRout1/one-clear-step.

### 8. Automate
`.github/workflows/ci.yml` runs `npm test` for pushes and pull requests using Node.js 20. `.github/workflows/pages.yml` publishes the static site on pushes to `main`. This keeps validation and deployment attached to repository changes.

## Capabilities and models

- **Codex capabilities used:** repository planning, multi-file implementation, test authoring, documentation, git commit history, and local command execution.
- **Models used:** GPT-6 (Codex, this session). No external model API is called by the app.
- **Human review:** the project owner should review the ranking weights and browser behavior before relying on the suggestion.

## Commit history

- `c9b1cd2` — Plan and build One Clear Step core
- `54e4f74` — Add local-first task picker interface
- `ef7c2c6` — Document lifecycle and automate checks
- Release commit: recorded after final test and bundle creation.
