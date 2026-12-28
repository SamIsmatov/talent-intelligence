# B-talent: Talent Identification and Compare Students

Own: `src/features/talent`, `src/features/compare`. Read `docs/tasks/B-common.md` first.
**Talent**

1. The ranking table is sortable by pressing any column name (rank, student, team, readiness by class order, overall, facilitator, the four groups, evidence). `#` is always the official rank from the default order, also when sorted by something else; pressing it returns to that order. The sort lives in `talentSort` in `useViewStore`. The subtitle says how the table is sorted now.
2. The cloud of shortlist buttons goes away: one `OptionMenu` "Shortlist" in the card header with the eleven lists, their counts and a short hint. The text under it stays.
3. Page layout: ranking about two thirds, at the right the shortlist and evidence coverage; both columns the same height, work view with `fit:`. Add under the table or at the right "Closest to proficient" (`closestToProficient`, 5 students, what is missing) if it fits without crowding; otherwise make it the first shortlist's detail.
4. Rows have a small button "Compare" (icon button with a name) that adds the student to `compareIds` (max 4) and shows whether the student is in it; when two or more are chosen a `TextLink` "Compare 3 students" appears in the card header.
   **Compare** (new page): choose two to four students (`compareIds`; when null start with the first three of `RANKED_STUDENTS`): name fields with a searchable `datalist` as in the profile's jump field, remove buttons, "Add student".
   Then: a head row with avatar, name link, team, readiness, overall score; "Skill groups" (`SeriesBarChart`, one series per student, tones from `SERIES_TONES`, height lg); one comparison table with a column per student: overall, facilitator, index, the four groups, levels passed, scenarios completed, PM score, experience, attendance (average), evidence, next step. The best value of a row is strong text. Missing values as `NotAvailable`.
   On phones the table scrolls sideways with a sticky first column if `DataTable` can do it, otherwise it simply scrolls.
