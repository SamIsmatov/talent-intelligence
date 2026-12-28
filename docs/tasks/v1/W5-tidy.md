# W5-tidy: last clean-up, no visible change
You may edit any file under `src` except `components/ui`, `data`, `types`, `styles` and tests. Nobody else is working now. The screen must look and behave the same.
1. `SectionCard` gets `resetKey?: string`: when it changes, the scrolling content goes to the top (same way as `TabView`).
   Use it in `ShortlistsCard`, `TrustDetailsCard` and `TeamHeatmapCard` instead of `key`, and delete the focus workaround there (`controlRef`, `restoreFocusRef`, the effect).
2. `npm run check:rules` reports four files over 150 lines: `CategoryBarChart`, `SeriesBarChart`, `FilterBar`, `MultiSelectFilter`. Split them along real seams, for example `BarValueLabel.tsx`, `BarTooltip.tsx`,
   a value axis and a category axis shared by both bar charts, `FilterControl.tsx` (one filter key -> its control), `MultiSelectOptions.tsx`. One component per file. The two bar charts should share code, not copy it. No new abstraction that is used once and hides nothing.
3. `domain/scoring.ts` exports `comparableAssessedSkills`; `profileMetrics.ts` uses it instead of its own copy.
4. `npx prettier --write src` at the end, then `npm run check` must pass completely.
