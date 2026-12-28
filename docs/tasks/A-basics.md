# A-basics: restyle the shared components, sortable tables

Own: `src/components/{text,badges,cards,entities,data-display}`.
All border classes were removed by a script. Now give every component its new look from DESIGN_RULES sections 3, 4, 5, 8. Judge each one: does it still read clearly without lines?

- `SectionCard`, `KpiCard`: `bg-card rounded-xl`, padding 5 (KPI 4), no shadow, no ring. The demo variant keeps its fill.
- `TonePill`: with `dot` = coloured dot + normal foreground text, no background, no padding. Without `dot` = quiet tag, `rounded-md`, neutral fill unless a tone is given. Links underline on hover.
- `ReadinessBadge`, `RunStatusBadge` use the dot form. `LevelBadge` is plain muted text. `PmBadge` a small tag. `ScoreBadge`: `rounded-md`, danger or success fill, in between `bg-muted text-heading`.
- `DataTable`: sorting from the contract. `sortRows` in `tableSort.ts` (pure, stable, null last in both directions, strings with `localeCompare`), tests in `tableSort.test.ts` next to it.
  Header buttons over the full cell width, arrow icon only on the sorted column and on hover or focus, `aria-sort` on the `th`. Header: muted text; sticky with the background of its surroundings (it must not show as a stripe inside a `Disclosure` or on a demo card: use `bg-inherit` through the chain or a `surface` helper).
  Rows without lines: `hover:bg-muted`, first and last cell rounded. More air: `px-2 py-2`.
- `ItemList`, `SelectableRow`: no lines, `rounded-lg`, hover fill, selected = `bg-accent`.
- `SegmentedControl`: `bg-field rounded-lg p-1`, active segment = `bg-card` with the text in `text-heading` (not a loud blue block). `TabView`: the same idea as `SegmentedControl`, a filled track that scrolls sideways on phones; no underline.
- `Disclosure`: `bg-muted rounded-lg`. `FactGrid`: `bg-muted rounded-lg`; when it is the only thing in a card its tiles may grow (`h-full`).
- New: `TargetRow`, `OptionMenu` (built on `Popover`; list with check mark, count at the right, hint under the label; arrow keys, Enter, Escape; focus returns to the button).
- `EmptyState`: one line, not italic, muted.
  `TableSort` is a type in `@/store/tableSort` (written by another agent).
