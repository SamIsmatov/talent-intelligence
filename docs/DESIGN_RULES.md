# Design rulebook

One dashboard, one look. If a rule and your taste disagree, the rule wins.
`npm run check:rules` enforces every rule marked **[auto]**.

## 1. Who it is for

HR and the project manager of a training lab. Every screen helps with one of three decisions:
who is ready for a real client, who needs help and with what, and what has to happen next.
A card that supports none of these does not belong here.

## 2. Pages arrange, components style **[auto]**

- `src/features/**` may use only layout classes: display, flex, grid, gap, width/height, overflow, alignment, order, responsive prefixes.
- Colour, font size, font weight, padding, margin, radius, shadow and `style={}` live only in `src/components/**`.
- Something missing? Do not style it in the page. Write it under "Missing" in your report.

## 3. No borders, ever **[auto]**

No border, divider, outline line or 1px ring on anything: cards, inputs, pills, tables, lists, tabs, tiles, menus.
Separate things with, in this order:

1. space, 2. a fill: page `bg-background` -> card `bg-card` -> inner area `bg-muted` -> control `bg-field`, 3. a soft shadow, only for things that float (menu, tooltip, panel).

- Hover and selected states change the fill. Table and list rows: no lines, `hover:bg-muted`, `rounded-md`.
- Focus rings stay: they are for the keyboard, not decoration.

## 4. Calm, not decorated

- **Rows of pastel badges are forbidden.** Default is plain text. At most one status and one score per row.
- A status (readiness, run status, result) is `TonePill dot`: a small coloured dot and normal text, no background.
- A tag (`TonePill` without dot) has a quiet neutral fill. Use it only for PM, a filter chip or a count.
- Difficulty, experience, team, rank, GitHub: plain muted text. No tag.
- `ScoreBadge` gets colour only when it says something: under 50 danger, 75 and over success, between them neutral.
- No icon in front of every label, no emoji, no glow.
- No gradient, except the loading shimmer (`skeleton-shimmer`), the only gradient allowed.

## 5. Fill the space

- A card uses its whole area. Nothing sits in a corner with an empty half below it: stretch it, add the next useful fact, or make the card smaller.
- Bars grow with the card. The visible gap between bars is 10-20px, less only when there are many.
- Screens are wide: show progress over time from left to right.
- Cards in one row have the same height.

## 6. Colour

- Raw colours exist only in `src/styles/tokens.css`. No Tailwind palette classes. **[auto]**
- A colour always has a meaning, called a `Tone` (`src/lib/tones.ts`).

| Tone    | Means                                                     |
| ------- | --------------------------------------------------------- |
| success | passed, proficient, score 75+, on track                   |
| info    | running, active, near proficient, default chart colour    |
| warning | needs attention, waiting, in development, on hold, behind |
| danger  | blocks a decision, failed, score under 50                 |
| neutral | everything normal, no evidence, not started               |
| teal    | planned, second chart series                              |
| purple  | project management, third chart series                    |

- Missing evidence is always neutral, never danger: missing is not low.
- Colour never works alone: there is always a word or a number next to it.
- Exception: the four score bands use danger, warning, info, success so neighbours differ.

## 7. Type

Seven sizes, no others **[auto]**: `text-xs` 11 captions, `text-sm` 12 secondary, `text-base` 13 body, `text-lg` 15,
`text-xl` 18 page and person names, `text-2xl` 22 KPI values, `text-3xl` 28.

- Weights: 400 body, 500 labels, 600 titles and values. No 700 or more.
- Headings, names and KPI values: `text-heading`. Secondary: `text-muted-foreground`. Numbers: `tabular-nums`. Sentence case, no all-caps.

## 8. Space and shape

- Gaps: 1, 1.5, 2, 3, 4, 6. Between cards `gap-4`. Inside a card `gap-3`. Label to value `gap-1`.
- Radius: cards `rounded-xl`, controls and inner areas `rounded-lg`, small tags and cells `rounded-md`. `rounded-full` only for dots, avatars and progress tracks.
- Never a card in a card. Only `grid-cols-[...]`, `grid-rows-[...]`, `auto-cols-[...]` may use brackets. **[auto]**

## 9. Use this, not that

| You need                         | Use                                                               | Never                              |
| -------------------------------- | ----------------------------------------------------------------- | ---------------------------------- |
| a panel                          | `SectionCard`                                                     | `Card` or a styled div             |
| a headline number                | `KpiCard`                                                         |                                    |
| small label/value tiles          | `FactGrid`                                                        |                                    |
| any table                        | `DataTable`, with `sortValue` on every column that can be ordered | `<table>`, `ui/table`              |
| a status                         | `ReadinessBadge`, `RunStatusBadge`, `TonePill dot`                | a coloured box                     |
| a score                          | `ScoreBadge`                                                      | a plain number                     |
| a missing value                  | `NotAvailable`                                                    | `null`, `0`, an empty cell         |
| an empty list                    | `EmptyState`                                                      |                                    |
| text in a page                   | `Text`, `Heading`                                                 | `<p className="text-...">`         |
| rows with something on the right | `ItemList` + `ItemRow`                                            |                                    |
| pick one of 2-4                  | `SegmentedControl`                                                |                                    |
| pick one of 5 or more            | `OptionMenu` (a button that opens a list)                         | a cloud of buttons                 |
| tabs                             | `TabView`                                                         |                                    |
| fold-out details                 | `Disclosure`                                                      | `<details>`                        |
| a bar with a label               | `ProgressRow`, with a goal: `TargetRow`                           |                                    |
| a chart                          | `components/charts`                                               | Recharts in a page                 |
| a student, team or other page    | `StudentLink`, `TeamLink`, `TextLink`                             | a plain string, a bare `Link`      |
| an icon                          | `lucide-react`, size 4                                            | inline SVG                         |
| an explanation                   | `InfoTip` (info icon), or a `title`                               | a visible paragraph of help text   |
| a status colour with a meaning   | `StatusDot` with `label`                                          | a bare coloured dot                |
| pick a student                   | `StudentPicker` (searchable)                                      | a text box, a long list of buttons |
| an icon that links               | `IconLink`                                                        | a text link with an icon           |
| a loading state                  | the page's row in `skeletonLayouts.ts`, `PageSkeleton`            | a spinner, a blank page            |

Pages may import from `components/ui` only `button`, `input` and `separator`. **[auto]**

## 10. Filters

- Every page with data has the same `FilterBar`: quick filters, a "Filters" button with the number in use, removable chips, the result count, "Clear all".
- The filter bar is sticky on every page. Pages without filters use `Toolbar` in the same sticky place.
- `src/config/pageFilters.ts` says which filters a page has. **Every filter there changes every card on the page.**
- A page never reads `snapshot.students` or `snapshot.runs` for what it shows. It uses `filterView(filters)`.
- Filters choose which students and runs are shown. They never recalculate a student's own score.

## 11. Charts

- One y axis. Faint grid (`--grid`), no axis lines. Bars have a 4px rounded end. Two or more series: legend. Tooltip always.
- Missing values are gaps, never zero. A series keeps its colour when filters change. Chart text uses text colours.

## 12. Layout

- Every page is one `PageLayout`. Pages scroll normally. Only side-by-side work views (list and detail) fill the window with the `fit:` prefix (from 1101 x 600).
- 2 columns from `md`, 1 column on phones. The page never scrolls sideways; wide tables scroll inside their card.
- Every page has a skeleton: one row per block in `skeletonLayouts.ts`, with the same grid as the page. Change both together.

## 13. Motion

Everything that changes on screen moves from what it was to what it is. Nothing just appears, and a plain fade is never the whole answer.

- **Pages** (native view transitions, `src/styles/transitions.css`): moving down the menu pushes the old page up and out while the new one comes from below; moving up is the reverse.
  Opening something (student, team, issue) grows it out of what was pressed: photo, name and score travel to their place on the new page. Going back shrinks it into the card again. Sidebar and filter bar stay still.
- **Inside a page**: a selection highlight travels to the new choice; tabs and detail views replace each other sideways in the direction of the choice (`SwapView`); lists and tables reorder, open and close gaps (`MotionList`, `DataTable`); numbers roll (`AnimatedNumber`); bars grow from the left or the bottom and move to new values when filters change.
- **Touch**: buttons and pressable cards give way a little when pressed (scale 0.98) and lift their fill on hover.
- **Timings** only from `src/lib/motion.ts`. Interface moves take 0.15 to 0.35 s, growing bars and numbers up to 0.7 s, page moves about 0.4 s. A group is finished within 0.4 s. Nothing loops, except the skeleton shimmer while data loads. Nothing moves without a reason, nothing blocks a click.
- Only `transform`, `opacity`, `clip-path` and `filter` are animated, or Motion's `layout`. First load: cards rise one after another once, never again when filters change.
- `prefers-reduced-motion`: everything is instant (`MotionConfig reducedMotion="user"` and a CSS media query).

## 14. Words

Simple English, short, no invented facts. An issue says what is wrong, who acts and what to do.

- A page shows labels and values. Explanations go behind `InfoTip` (via the `info` props) or a `title`.
- Never repeat a number that is already on the page.
- No visible subheader that only explains. Cut it or put it behind `InfoTip`.

## 15. Accessibility

Real buttons and links, visible focus, `aria-label` on icon-only buttons, `aria-sort` on sorted columns, `aria-pressed`/`aria-selected` from the primitives.
