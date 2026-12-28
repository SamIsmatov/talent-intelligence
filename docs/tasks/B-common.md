# Rules for every page task in this round

- The shared components, the filters and the domain functions are finished and frozen. Read their real code first.
- The page takes `filters` from `usePageFilters(page)` and data from `filterView(filters)` (Issues: `findIssues(filters)`). Every card on the page uses that filtered data. Nothing on the page reads `snapshot.students` or `snapshot.runs` for what it shows, only for "of 44" totals.
- `filterSummary` is always given, like "21 of 44 students" or "8 of 29 scenario runs".
- Layout: DESIGN_RULES sections 5 and 12. `gap-4`. No half-empty cards. Think about 1440 x 900 first, then 1920, 1100, 768 and 360.
- Every table column that can be ordered has `sortValue` (readiness by `READINESS_ORDER`, dates by time, levels by `levelRank`).
- Keep facts and wording that are not mentioned in your task. Nothing gets lost by accident.
- The page component stays under 90 lines, card components under 130. Calculations go to `lib/`.
- **Motion** (DESIGN_RULES section 13): most of it comes from the shared components. In the page: use `MotionList` for lists that filters change, `SwapView` when a selection changes the detail, `AnimatedNumber` for numbers that filters change, `Reveal index` for the order in which cards rise.
  Links to details use the shared link components (they have `viewTransition`); `navigate` gets `{ viewTransition: true }`. The components in `src/components/motion` are being written by another agent at the same time: trust the contract.
