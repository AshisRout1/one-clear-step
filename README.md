# One Clear Step

A quiet, local-first task picker for days when the list feels bigger than the day. Add a few actions, mark how much they matter and how much effort they need, then let the app suggest one useful place to begin.

**No account, install, or third-party dependency needed.** Run it on your computer; tasks stay in this browser's local storage.

## Live app

Open [One Clear Step on GitHub Pages](https://ashisrout1.github.io/one-clear-step/?v=1.1.0).

## Run it

Requires Node.js 20+. From this folder:

```sh
node serve.mjs
```

Open <http://127.0.0.1:4173>. Press `Ctrl+C` in the terminal to stop the server. The server listens only on your computer.

## Use it

1. Add an action in plain language. Keep it small enough to start.
2. Choose its importance, effort, and time estimate.
3. Select **Find my next step** for a suggestion, or pick any task from the list.
4. Mark a task done when it is finished. Use **Clear completed** to tidy up.

## Quick assistant

Use the assistant under the list to do common actions in a short command:

- `add call the dentist` — adds a 20-minute action with default effort and importance.
- `next` — picks a suggested action using the same visible scoring rules as the button above.
- `done call the dentist` — marks a matching open action complete.
- `remove call the dentist` — removes a matching open action.
- `list` — summarizes open actions.
- `clear completed` — removes completed actions.

If a phrase matches several actions, the assistant asks for a more specific phrase instead of guessing. It is a small command-based helper, not an open-ended AI chatbot; commands run locally and do not send task text anywhere.

The suggestion favors important, quick, low-effort work. A small urgency boost applies to tasks due today or overdue. Every task gets a tiny tie-breaker derived from its stable ID, so the ordering stays consistent. This is a nudge, not a claim to know your priorities.

## Develop

```sh
npm test
```

The test suite uses Node's built-in test runner; no package install is required.

## Privacy and storage

Data is stored only in this browser under the `one-clear-step.tasks.v1` local-storage key. Clearing browser site data removes it. There is no sync or backup. The app does not send data anywhere.

## Project guide

- `AGENTS.md` gives repository-specific working rules.
- `docs/LIFECYCLE.md` records the eight challenge stages and project decisions.
- `docs/REVIEW.md` records the final review and known limitations.
- `.github/workflows/ci.yml` runs tests on pushes and pull requests.
- `.github/workflows/pages.yml` deploys the app to GitHub Pages when `main` changes.

## License

MIT. See `LICENSE`.
