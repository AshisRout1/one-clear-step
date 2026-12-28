# Review notes

## Product and code review

- Core ranking is separated from browser code and covered by deterministic tests.
- Input is normalized and length-limited. User-entered task text is escaped before HTML rendering.
- Malformed local storage falls back to an empty list instead of breaking startup.
- The interface includes semantic labels, keyboard focus styling, a live status region, and responsive layout.
- The ranking is visible in source and described in the README; it makes no claim to understand context.
- The quick assistant uses explicit, documented commands. It does not pretend to understand arbitrary requests and does not call an AI service.
- Ambiguous task-title matches return a clarification prompt rather than changing multiple tasks.

## Verification

- `npm test`: 8 tests passed.
- The Node server starts and serves the app on loopback.
- Live-page smoke check confirmed the assistant can add and remove a task; the temporary test action was removed.
- The in-app browser could not reach the local preview at `127.0.0.1:4173` (`ERR_CONNECTION_TIMED_OUT`), so the live page was used for interaction review.

## Limitations

- Data is tied to one browser profile and has no export, import, or synchronization.
- Date urgency compares calendar date strings using the user's local date from the browser. Exact due times and timezone semantics are out of scope.
- The static app requires a modern browser with ES module and local-storage support. Run the included local server to load modules reliably.
- The assistant only supports the documented command patterns; it is not a general-purpose conversational model.
- No automated browser or screen-reader audit has been performed.

## Follow-up ideas

- Add export/import with a clear local-only flow.
- Add an option to hide due-date urgency or adjust scoring weights.
- Verify with keyboard-only and screen-reader users; add browser interaction tests if the project grows.
