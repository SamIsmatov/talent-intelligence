# B-overview: Executive Overview and Issues

Own: `src/features/overview`, `src/features/issues`. Read `docs/tasks/B-common.md` first.
**Overview.** The row of coloured pills under the filter bar goes away completely. New order, normal scrolling page:

1. Six `KpiCard`s (as now).
2. Two cards side by side, about 3 : 2: "Path to client-ready" (`FunnelSteps` with `levelFunnel`) and "Needs action" (the four most important issues as `ItemRow`s: title, who acts, link to Issues; count of all issues in the title; good empty state).
3. Readiness donut, overall score bands, skill groups (three cards, chart height at least 15rem; the bars fill the cards).
4. "What holds students back" (`readinessGaps` as horizontal bars, the number of students, tooltip with names, first six) and "Running scenarios" (`ScheduleRow` per running run: done against time used, days left, end date, team).
5. Students by team, scenario runs by project.
   Rework the notes under "About this data" to match.
   **Issues** (new page, filter bar on top): one line of three numbers as `KpiCard`s that also say what they mean (Blockers, Warnings, Students affected), then issues grouped by severity or by owner (a `SegmentedControl` "Group by": Severity, Owner, Team).
   Each issue is a row with: what is wrong (title, strong), detail, the action, owner, team, and the students it touches as links (first four, then "+3"). One link to the place where it can be checked (scenario: set `scenarioKey` in `useViewStore` and go to Scenarios; student; team; Data Trust).
   It must read like a to-do list, not like a wall of tags: plain text, one coloured dot for severity. Long groups are fine, no nested scrolling. Empty state: "Nothing needs action in this view."
