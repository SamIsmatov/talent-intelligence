# M-charts: motion in charts and special displays

Own: `src/components/{charts,visuals}`. Read DESIGN_RULES section 13 and `src/lib/motion.ts`. `components/motion` is being written by another agent: use its contracts.

- Recharts: turn animation on once in `chartDefaults.ts` (about 600ms, ease like `EASE.enter`), so bars grow from the axis and, when filters change, move from the old to the new value; donut slices sweep; the radar shape unfolds. Custom `shape` functions must keep working while values change. Value labels count along or appear when the bar arrives; they never jump. Off with reduced motion (`useReducedMotion`).
- Hover: the hovered bar stays, the others dim a little (0.45), the tooltip follows smoothly.
- `FunnelSteps`, `SprintProgress`, `ScheduleRow`, `Timeline`: `GrowBar`, one row after another; in `SprintProgress` sprint 1, 2, 3 grow one after the other in time order. The time marks drop in after the bars.
- `SkillMatrix`/`HeatCell`: cells appear in a quick diagonal wave on first load only; on hover the cell lifts (scale 1.12) and its row name and column name get stronger. When filters change, blocks are a `MotionList`.
- `KanbanColumn`: cards are a `MotionList`, so a filter change makes them travel.
- `LevelStepper`: steps fill one after another up to the current one.
- `StudentCard`: `Pressable`; photo, name and score are `SharedElement`s active when `useOpenTransition(paths.student(id))` is true; the link uses `viewTransition`.
- `ChatThread`: a sent message flies up from the composer, the answer grows from its corner; `SuggestionList` items press and travel into the thread if that is simple, otherwise press only.
  Reference for ideas: `.agy/refs/arc-bar-chart.txt`, `interior-heat-cells.txt`, `interior-progress-bar.txt`.
