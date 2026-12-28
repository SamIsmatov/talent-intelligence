# W4-shared: review fixes in shared code
Own: `src/components/{text,badges,cards,entities,charts,visuals,layout}`, `src/components/data-display` except `SegmentedControl.tsx`, `src/domain/filters.ts`.
Another agent fixes `src/features` at the same time against the updated `docs/CONTRACTS.md`; another one owns `src/components/filters`. Type errors in their files are expected. Keep the look.
Background: `.agy/reports/W3-a11y.md` and `W3-design.md`. Check each point against the code first, then fix:
1. Contract changes: `Heading` tags; `TextLink` (`text-info-text`, underline on hover, visible focus), used by `StudentLink` and `TeamLink`; `TabView` replaces `TabBar` (delete it), real `TabsContent` inside `Tabs`; required `label` on all five charts; `runFilterSummary`.
2. `KanbanColumn` heading is `level="section"`. The progress bar in `KanbanCard` has an accessible name.
3. `TonePill`: never wider than its parent (`max-w-full`), long text ends with an ellipsis.
4. Focus rings are not clipped by scrolling containers (`StatusStrip`, `TabView`, `Heatmap`, `SectionCard scroll`, `PageLayout` body): inset rings, or padding with a matching negative margin so nothing moves.
5. `Heatmap` inside `SectionCard scroll`: one scroll area, not two; the header row stays visible while scrolling (sticky, card background).
6. `DonutChart`: in a narrow card (under 16rem) ring and legend fit into 11rem of height without being cut.
7. `Timeline`: the row's `title` is also readable by screen readers.
8. Remove unused props and unneeded `export`s named in W3-design finding 11 that are in your files. Gaps only from DESIGN_RULES section 4 (`AppSidebar` has `gap-2.5`).
