# W1-visuals: special displays
Own: `src/components/visuals`.
Build the visuals section of CONTRACTS.md. They sit next to the cards, badges and tables another agent is writing: use those (`Text`, `Heading`, `TonePill`, `EmptyState`, ...) and the same spacing, so nothing looks foreign.

Details:
- `Heatmap` (original CSS 130-135, code 909-932): CSS grid, sticky label column, header row, group title rows. One cell component `HeatCell`: null -> `bg-hatch` with muted "n/a"; under 50 -> danger soft;
  50-100 -> `color-mix(in srgb, var(--heat) N%, var(--card))` with N from 12 to 87 by inline style; text `text-heading`, and `text-heat-contrast` from 90 up. Scrolls sideways inside itself on phones.
- `Timeline` (CSS 144-155, code 956-966): label column, lane, bar with progress inside, a danger line for `now`, about 8 date ticks (whole-week steps, rule at line 959). Positions in percent by inline style. The last tick must not overflow. Scale helper in `timelineScale.ts`.
  Labels never overlap the bars; on phones the label column gets narrower and truncates.
- `KanbanColumn`, `KanbanCard` (CSS 136-143, code 949-955): column `bg-muted/60 rounded-xl border`, title and count pill, own scroll in fit mode; card `bg-card rounded-md border`; demo variant uses `bg-demo`.
- `LevelStepper` (CSS 239-242, code 739-742): equal steps, soft tone background, level name, status text under it, " (optional)" as in the original. Must fit a 250px wide card: 2x2 there, one row when wide (container query).
- `StudentCard` (code 721-724): avatar, name, PM badge, "T01 · 4 completed · evidence 100%", readiness badge, score with one decimal, active dot with word. The whole card is one link, so nothing inside may be a link. Hover changes the border colour.
- `ChatThread`, `ChatComposer`, `SuggestionList` (CSS 213-218, code 1113-1127): user messages at the right on `bg-accent`, assistant at the left on `bg-muted`, note as caption. Composer: shadcn `Input` and `Button`, submits on Enter, ignores empty text, clears after sending, focused on mount.
- `StatusStrip`: flex row, gap-2, sideways scroll without a visible scrollbar.
