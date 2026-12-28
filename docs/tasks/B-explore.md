# B-explore: Explore, a pivot table over the lab's own data

Own: `src/features/explore`, `src/domain/pivot.ts` and `src/domain/__tests__/pivot.test.ts`. Read `docs/tasks/B-common.md` first.
The idea comes from pivot tools like Flexmonster, built small and for this data. HR and the PM ask things like "KPI index by project and difficulty" or "pass rate by team and level".

- `pivot.ts` from CONTRACTS.md: one record per student and run in the filtered view. "Students" counts different people; averages ignore missing values and are taken over records, also for totals (never an average of averages); "Pass rate" over completed and assessed records. Natural order for levels, readiness and status, alphabetical for the rest, months in time order. Tests for these rules against numbers you calculate in the test in a second way.
- **Field bar**: three wells, "Rows" (one or two fields), "Columns" (none or one) and "Value". Fields are chips: drag them between wells and change their order (Motion drag, `Reorder`), and everything also works without dragging: each well has a "+" menu (`OptionMenu`) and each chip a remove button. "Swap rows and columns" button. A row of ready-made views as `OptionMenu` "View": "KPI index by project and difficulty", "Pass rate by team and difficulty", "Students by readiness and team", "Technical by role and difficulty".
- **Table**: a table with styling is a shared component, so create `src/components/visuals/PivotGrid.tsx` (you may add only this one file there): sticky first column and header, cells tinted by value like the skill matrix (for counts a neutral scale), totals at the right and bottom, first-level rows fold in and out with motion, sort by pressing a column name.
- Pressing a cell opens "Who is behind this" next to or under the table: the students as links with their score, with `SwapView` when another cell is chosen.
- "Copy as CSV" button with a short "Copied" answer in place.
- Empty states for no data and for no fields. State (fields, sort) lives in a store file `src/store/useExploreStore.ts` (you may add this file).
