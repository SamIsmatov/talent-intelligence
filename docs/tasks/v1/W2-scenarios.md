# W2-scenarios: Scenario Performance
Own: `src/features/scenarios`. Read `docs/tasks/W2-common.md` first. Original: lines 861-907, CSS 276.
- Left column (380px in fit mode): comparison chart (`SeriesBarChart height="sm" hideCategories`, KPI index info and facilitator teal, runs with an index only), then the scrolling list of scenarios (`SelectableRow`; facilitator score or "–" at the right).
- Right: details of the selected scenario, scrolls by itself, back to the top when the selection changes. Selection = `scenarioKey` in `useViewStore`; when it is not in the filtered list show the first item, without writing to the store during render.
- The sub-line shows `runStatusLabel`, with "sprint 2 of 3" only for running ones. "planned / actual": weeks for completed, "running", "not started" or "on hold" for the others.
- Contributions show each member's KPI index, technical score and attendance; "(left)" when not a member at the end.
- Demo rows have their own detail component.
