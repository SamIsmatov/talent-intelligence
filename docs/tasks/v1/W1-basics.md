# W1-basics: text, badges, cards, entities, data display
Own: `src/components/{text,badges,cards,entities,data-display}`.
Build every component in those sections of CONTRACTS.md. All pages are made of these, so they must look like one family:
calm, dense, precise. Original look: CSS lines 88-130, 156-175, 203-232 and helpers 335-343, 656-659, 712-714.

Details:
- `TonePill`: built on shadcn `Badge`, h-5, `rounded-full`, `text-xs font-medium`, 1px border, classes from `TONE_CLASSES[tone].soft`.
  `to` renders a router `Link`, `href` an external link (`target="_blank" rel="noopener"`), both with a visible hover. Every other badge renders `TonePill`,
  except `ScoreBadge` (same height, `rounded-md`, `min-w-10`, centred, `font-semibold tabular-nums`, tone from `scoreTone`) and `DemoBadge` (`bg-demo`).
- `ReadinessBadge` = TonePill with dot. `LevelBadge` = neutral pill with LEVEL_LABEL.
- `SectionCard`: built on shadcn `Card` (`ring-0 border`, no shadow, gap-3). `Heading` section + `description` as muted caption, `action` at the top right.
  Always `h-full min-w-0`. `scroll`: the card is `fit:min-h-0` and only its content scrolls, so the title stays visible. `fill`: content is `flex-1 min-h-0`.
- `KpiCard`: label (muted, text-sm), value (`text-2xl font-semibold text-heading tabular-nums`), note (caption, one line, truncated, with `title` when it is a string).
- `DataTable`: built on shadcn `Table`. Header row muted `text-xs font-medium`, sticky at the top of the scrolling card with the card background. Rows `py-1.5`, hover `bg-muted/50`,
  cells aligned top, `align: "right"` = right aligned with `tabular-nums`. Generic component `DataTable<Row>`. Empty -> one full-width cell with `EmptyState`.
- `FactGrid`: tiles on `bg-muted rounded-md`, value `font-semibold text-heading`, label caption. 2 columns on phones.
- `ProgressRow`: built on shadcn `Progress`; label and value above or beside the bar in one grid so rows line up. Null -> empty bar and NotAvailable.
- `SegmentedControl`: shadcn `ToggleGroup`, one value always selected (ignore a click on the active one), selected = `bg-primary text-primary-foreground`, wraps when narrow. Base UI's group value is an array.
- `TabBar`: shadcn `Tabs`, line variant, scrolls sideways on phones, no visible scrollbar.
- `Disclosure`: shadcn `Collapsible` with a chevron that turns.
- `StudentAvatar`: port the two SVGs and the surname rule at lines 653-659. Colours from `var(--avatar-*)`; put the shapes in `.tsx` files of their own (`AvatarFigure.tsx`) if needed, the name rule in `avatarFigure.ts`.
- `StudentLink` -> `paths.student(id)`, `TeamLink` -> `paths.team(code)` from `@/config/paths`; `text-info-text`, underline on hover.
- `KpiTable` and `SkillList`: original lines 712-714, built from `DataTable` and `ItemList`.
