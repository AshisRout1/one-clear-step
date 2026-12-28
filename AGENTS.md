# Agent Guide

## Project shape
- `src/core.js` contains pure task validation, scoring, and selection logic.
- `src/chat.js` parses local assistant commands and returns task-list updates without network calls.
- `src/app.js` owns DOM rendering and local-storage interactions.
- `tests/` contains Node's built-in test suite. Keep core logic testable without a browser.
- `docs/` records design decisions, lifecycle evidence, and review notes.

## Working rules
- Keep the app dependency-free and local-first. Never transmit task content.
- Use semantic HTML, visible focus, and accessible labels/status messages.
- Escape user text before inserting it into HTML.
- Preserve the storage key format; handle malformed stored data safely.
- Add or update tests for changed core behavior. Run `npm test` before shipping.
- Keep assistant commands deterministic, explainable, and local; never send task text to an external service.
- Keep UI copy calm and direct. Suggestions are guidance, not commands.
