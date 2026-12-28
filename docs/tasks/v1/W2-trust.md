# W2-trust: Data Trust and Ask AI
Own: `src/features/trust` and `src/features/assistant`. Read `docs/tasks/W2-common.md` first.
Data Trust, original lines 1052-1108, CSS 219-220 and 283:
- Six `KpiCard`s, then one scrolling card with a `SegmentedControl` in its header (`trustTab` in `useViewStore`) for student gaps, scenario checks and data sources, each a component with a `DataTable`.
- `lib/trust.ts`: the totals, `findStudentGaps()` returning `{ student, blocking, thinner, information }` (string lists), `checkRuns()`. Checks are `TonePill`s without dot: ok success, warn warning, bad danger, none neutral. Table rows for runs: planned runs are left out as in the original.
Ask AI, original lines 1109-1133, CSS 284:
- Chat card (thread fills the height, composer at the bottom) and at the right "Try asking" (`SuggestionList`) and "How it will work" (`BulletList` and the "Not connected" pill). Messages in `useChatStore`. When there are no messages show the greeting as an assistant message.
