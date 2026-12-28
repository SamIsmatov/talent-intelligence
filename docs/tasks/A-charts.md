# A-charts: charts and special displays

Own: `src/components/{charts,visuals}`.
All border classes were removed by a script. Restyle by DESIGN_RULES sections 3, 5, 11 and build the changed contracts.

- Bars fill the card. Remove the fixed 28px maximum. Visible gap between neighbouring bars (or groups) 10-20px, shrinking to at least 4px when there are many. Recharts applies `barCategoryGap` on both sides of a category, so calculate from the plot size (`ResponsiveContainer`/`useChartWidth`, or a function of the number of bars) and cap a single bar at 160px wide (upright) or 56px thick (lying). Inside a group: 2px. Works for `CategoryBarChart` and `SeriesBarChart` with 1, 4, 8 and 24 categories.
- Value labels: 12px, `font-weight 600`, heading colour.
- Delete `TrendLineChart` and what only it used.
- `SkillMatrix` replaces `Heatmap` and `HeatCell` stays: cells `size-10`, `rounded-md`, gap-1. Blocks per group wrap with `grid-cols-[repeat(auto-fit,minmax(...,1fr))]` so two or three teams sit side by side on a wide screen and the full width is used without stretching cells into rectangles: extra width goes to the name column. Each block has its title and column names. On phones the block scrolls sideways with a sticky name column.
- New: `SprintProgress` (sprints left to right; all rows share the same sprint columns so they line up; bar height about 28px, value inside the bar's end or right after it, tone from the score; a missing sprint is an empty track with "–"; change as "+9.3" success or "-2.1" danger, neutral under 1 point),
  `ScheduleRow`, `FunnelSteps` (bars about 36px thick, label and count readable on both the filled and the empty part).
- `LevelStepper`: no lines; soft fill, `rounded-lg`. `direction="vertical"`: a column that fills the height it gets (`h-full`, rows `flex-1`, at least 44px), level name at the left, status with dot at the right.
- `KanbanColumn` = `bg-muted rounded-xl`, `KanbanCard` = `bg-card rounded-lg`, no lines. `Timeline`: rows without lines, alternate row fill `bg-muted/50`, bars `rounded-md`, the "now" line stays (it is a mark, build it as a filled element).
- `StudentCard`: hover = fill change; readiness as dot text; `SuggestionList`: `bg-field` buttons. Delete `StatusStrip`.
