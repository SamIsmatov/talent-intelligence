# W2-overview: Executive Overview
Own: `src/features/overview`. Read `docs/tasks/W2-common.md` first. Original: lines 565-650, CSS 246-275 and 290.
- `StatusStrip` with the five status pills (`TonePill to=...`, `dot`), then six `KpiCard`s in one row (3 per row under 1280px, 2 on phones), then six chart cards 3 x 2 (`SectionCard fill`, 2 per row under 1280px, 1 on phones).
- Charts: readiness donut, score bands (danger, warning, info, success), skill groups horizontal 0-100 (group flat for everyone = neutral, under 50 = danger, tooltip texts as original), students by team stacked active/not active,
  runs by project stacked by status (`RUN_STATUS_TONE`, legend from the chart), running scenarios horizontal in percent with the original tooltip.
- Rows: strip and tiles keep their height, the chart grid takes the rest with each row at least 210px, then the body scrolls.
- `lib/overview.ts` holds one function per chart plus the totals. Totals show "/ all" only when filtered.
