# B-delivery: Scenario Performance, Pipeline, Data Trust, Ask AI

Own: `src/features/{scenarios,pipeline,trust,assistant}`. Read `docs/tasks/B-common.md` first.
**Scenarios**: list at the left, details at the right, work view with `fit:`. The comparison chart with about 24 groups is unreadable in the narrow left column: move it to its own full-width card above or below, high enough, with category names in the tooltip, and let the list use the whole left column. Detail: facts, outcome, criteria (sortable), contributions (sortable). For a running run add `ScheduleRow`.
**Pipeline**: board, timeline and milestones as now in the new look. Running cards show "Behind" or "On track" from `schedule` as dot text. The board columns have equal height; long columns scroll inside from the `fit:` size.
**Data Trust**: now has filters: all three tables, the six numbers and the counts use `filterView(filters)` (`lib/trust.ts` functions take students and runs as parameters). Data sources are not filtered; say so in that tab. Checks are dot text, not coloured pills; the three gap columns are plain text lists with a dot. All tables sortable. A `TextLink` to Issues: "See what needs action".
**Ask AI**: new look only.
