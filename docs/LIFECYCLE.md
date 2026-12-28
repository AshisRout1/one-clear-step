# Lifecycle evidence

## Project statement
**Problem:** when a person has many unfinished tasks, deciding where to start can itself become work.

**Audience:** anyone who wants a lightweight private way to externalize tasks and choose one manageable action.

**Promise:** add actions with importance, effort, time, and optional due dates; get one explainable suggestion; finish or remove items. The app works offline after loading and stores data in browser local storage.

**Boundaries:** no account, sync, server, notifications, collaboration, or AI-generated advice. Task content stays in the browser. The ranking is a transparent heuristic and users can ignore it.

## Stage record

### 1. Understand
The friction is not lack of another large productivity system; it is the moment of choosing a starting point. That points to a small capture-and-select loop with low setup cost. Success means a new user can capture work, understand why an item might be a good start, and mark it finished without creating an account.

### 2. Plan
Build a static HTML/CSS/JavaScript app with no runtime dependencies. Split pure normalization, persistence, and ranking into `src/core.js`; keep DOM and interaction wiring in `src/app.js`. Add node:test coverage for normalization, ranking, urgency, and storage recovery. Keep scope to add, recommend, complete, delete, and clear completed tasks.

Ranking: importance contributes 8/18/30 points; shorter estimates get a small bounded bonus; effort costs 0/7/14; due today or overdue adds 18. A stable ID hash breaks close ties. Completed tasks are excluded. All weights are intentionally easy to inspect and tune.

### 3. Build
Implemented the responsive interface, keyboard-accessible form and controls, live status announcements, local storage, deterministic ranking, and dependency-free tests. Added a GitHub Actions workflow to run the test suite on pushes and pull requests.

### 4. Test
`npm test` runs four focused Node built-in tests: input normalization and bounds, completion exclusion and priority, due-date urgency, and valid/malformed persistence. Manual browser review is recorded below after final checks.

### 5. Review
See `REVIEW.md` for the final code and UX review, observed limitations, and follow-up ideas.

### 6. Document
This README covers use, setup, privacy, storage, tests, and project layout. `AGENTS.md` documents repository-specific rules. This evidence file records decisions and stages.

### 7. Ship
Runnable release: open `index.html` in a modern browser. No install is needed. `npm test` needs Node.js 20+. The app can also be served as static files. Source is intended to be published as a public GitHub repository; its release link is recorded in the root README once publication is available.

### 8. Automate
`.github/workflows/ci.yml` runs `npm test` for pushes and pull requests using Node.js 20. This keeps validation attached to proposed changes.

## Capabilities and models

- **Codex capabilities used:** repository planning, multi-file implementation, test authoring, documentation, and local command execution.
- **Models used:** GPT-6 (Codex, this session). No external model API is called by the app.
- **Human review:** the project owner should review the ranking weights and browser behavior before relying on the suggestion.

## Evidence to refresh before publication

Record actual commit hashes and the public repository URL after publication. Add a screenshot or CI run link if available. Do not claim a hosted deployment unless one exists.
