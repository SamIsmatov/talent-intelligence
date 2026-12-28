# W1-charts: charts
Own: `src/components/charts`.
Build the charts section of CONTRACTS.md on shadcn `ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent` (`src/components/ui/chart.tsx`, Recharts 3).
Original charts: lines 508-514, 618-649, 851-858, 896-906, 940-944.

Details:
- `ChartContainer` has `aspect-video` by default. Override it with `aspect-auto w-full` plus the height, or the page layout breaks. Put this once in `ChartFrame.tsx` (props: config, height, label, children) that all charts use. `fill` = `h-full min-h-36`. `label` becomes the accessible name.
- Colours only from `TONE_COLOR`. Build the `ChartConfig` from series in one helper file `chartConfig.ts`.
- Shared axis, grid and margin settings in `chartDefaults.ts`, so every chart looks the same: grid `stroke="var(--border)"`, only lines for the value axis, no axis line, no tick line, ticks 11px muted, small margins.
- Bars: `maxBarSize` 28, `radius` 4 on the outer end only. In stacked charts only the last non-empty segment of each bar is rounded, or none, plus a 2px gap in the card colour between segments.
- Horizontal bars: the category axis is as wide as its longest label needs (up to 160px) and long names must never be cut without an ellipsis. Show every category.
- `CategoryBarChart` shows the value at the end of each bar (`LabelList`, foreground colour, max one decimal), nothing for null.
- Whole-number axes for counts (`allowDecimals={false}`).
- Donut: ring `innerRadius` about 62%, 2px gap between slices, total and the word "total" in the centre, legend list at the right (dot, name, count) as HTML, not SVG; it moves under the ring only when narrower than about 16rem.
- Radar: null must leave a gap in the shape and must not be drawn as 0; add " (n/a)" to its axis label. Dots on known points. If Recharts cannot leave a gap, draw only the known points and the segments between neighbouring known points (custom `shape`).
- Line: 2px, dots, `connectNulls`, `type="monotone"`, y 0..max.
- `isAnimationActive={false}` everywhere.
