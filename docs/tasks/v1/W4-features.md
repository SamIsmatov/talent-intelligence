# W4-features: review fixes in the pages
Own: `src/features`. Another agent changes the shared components at the same time: code against the updated `docs/CONTRACTS.md` (`TabView`, `TextLink`, required chart `label`, `runFilterSummary`). Type errors from that are expected until it is done.
Background: `.agy/reports/W3-parity-a.md`, `W3-a11y.md`, `W3-design.md`. Check each point against the code first, then fix:
1. W3-parity-a findings 1, 2 (use a `success` tone on the text when seen in the last 24 hours) and 3.
2. Every chart gets `label` = the title of its card. `ProfileTabs` uses `TabView` with `resetKey={student.id}`; its own scroll code goes away. Bare `Link`s become `TextLink`. `runFilterSummary` replaces the three copies.
3. `ProfileNav` keeps keyboard focus when moving to the next student (no `key` that remounts it). Fold-outs and the summary card start fresh for each student (`key={student.id}` on them); the scrolling cards on Trust, Talent shortlists and Team heatmap start at the top when their tab, list or team changes (`key`).
4. Headings: `ReconcileList` and `TaskDeliveryCard` use `level="sub"` for their inner titles; check for others.
5. `TrustDetailsCard`: the segmented control goes into the card body above the table, as in `ShortlistsCard`; nothing may be cut at 360px.
6. Small windows: `ScenariosPage` left column rows `auto` and at least 180px, `TeamsPage` second row at least 250px, `OverviewPage` chart rows at least 232px at every width where the donut fits (see W3-design 2, 3, 4).
7. Timeline `title` starts with the status ("Completed · 100% done"). Flat skill groups on the Overview say "same for all" in the label.
8. Tones: weighted groups on the Skills tab follow the score like the bars above them; "Active" is `info`; the rank pill is `neutral`.
9. `profileMetrics.ts` must not repeat what `domain/scoring.ts` has. Remove unneeded `export`s named in W3-design finding 11. Gaps only 1, 1.5, 2, 3, 4, 6 (`ProfileIdentityCard` has `gap-x-5`).
Not to change: the four colours of the score bands.
