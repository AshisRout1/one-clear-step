# Review notes

## Product and code review

- Core ranking is separated from browser code and covered by deterministic tests.
- Input is normalized and length-limited. User-entered task text is escaped before HTML rendering.
- Malformed local storage falls back to an empty list instead of breaking startup.
- The interface includes semantic labels, keyboard focus styling, a live status region, and responsive layout.
- The ranking is visible in source and described in the README; it makes no claim to understand context.

## Limitations

- Data is tied to one browser profile and has no export, import, or synchronization.
- Date urgency compares calendar date strings using the user's local date from the browser. Exact due times and timezone semantics are out of scope.
- The static app requires a modern browser with ES module and local-storage support. Direct-file behavior can vary by browser; a static server is a reliable fallback.
- Google Fonts are optional decoration, but this first version references the hosted font stylesheet. For fully network-independent presentation, remove the import in `styles.css`; system fallbacks remain.
- No automated browser or screen-reader audit has been performed.

## Follow-up ideas

- Add export/import with a clear local-only flow.
- Add an option to hide due-date urgency or adjust scoring weights.
- Verify with keyboard-only and screen-reader users; add browser interaction tests if the project grows.
