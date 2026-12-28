# W2-teams: Team Performance
Own: `src/features/teams`. Read `docs/tasks/W2-common.md` first. Original: lines 909-945, CSS 277-279.
- `/teams` shows all teams, `/teams/:teamCode` one team with a "← All teams" link. Unknown code shows the empty state.
- Team cards in one row that scrolls sideways in fit mode (`fit:grid-flow-col fit:auto-cols-[minmax(270px,1fr)]`), wrapping grid below that. Card: name, average, four facts, members and top student.
- Under it: overall score by team (only when more than one team) one third, `Heatmap` two thirds, both use the remaining height, heatmap scrolls.
- Scores are of that team's completed scenarios only (`teamScores`). Short area names from the original line 914 go to `lib/teams.ts`.
