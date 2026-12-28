# B-teams: Team Performance

Own: `src/features/teams`. Read `docs/tasks/B-common.md` first.
The user described the layout exactly:

1. Top area, about the free height of the window (`min-h` about 32rem, on `fit:` screens `calc` is not available as a class, so use a row of the page grid): at the left about 20% (min 260px) a **vertical** list of the team cards that scrolls inside itself; at the right about 80% the card "Overall score by team" with a chart that fills the height. Both have the same height.
   Team cards are compact: name, score, the four facts, members and top student. The selected or single team is not needed: pressing a team name opens the team.
2. Below, over the full width: the student and skill matrix (`SkillMatrix`), square cells, one block per team, two or three blocks side by side. Height as needed, the page scrolls. No scrolling inside the matrix card.
3. Filters change all three. `category` changes the score in the cards and the chart (say which in the subtitle).
4. `/teams/T03`: link back to all teams, the team card with more room, its scenario runs as a sortable `DataTable` (project, level, status, dates, KPI index, facilitator, goals met), a small chart of the members' scores instead of the team chart, then the matrix block. No empty halves.
5. Motion: team name and score are `SharedElement`s (`team-title`, `team-score`) between the list and the team page. Hovering a team in the list lights up its bar and its matrix block and the other way round, if that stays simple (local state in the page).
