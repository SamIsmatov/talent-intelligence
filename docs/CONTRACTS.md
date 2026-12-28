# Contracts

Fixed names and signatures. Everyone builds against these, also while the other side is still being written.
Do not rename, add props, or change a signature. A needed change goes under "Missing" in your report.
Types come from `@/types`. `Tone` classes come from `@/lib/tones`. Formatting comes from `@/lib/format`.

## domain/ (pure functions)

```ts
// time.ts
SNAPSHOT_TIME: number                      // parseUtc(snapshot.generatedAt)

// runs.ts
REQUIRED_LEVELS: Level[]                   // Easy, Medium, Hard
LEVEL_LABEL: Record<Level, string>         // "Easy / Build", "Medium / Extend", "Hard / Design", "AI / Maintenance"
RUN_STATUS_ORDER: RunStatusLabel[]         // Planned, Running, Completed, On Hold
ALL_LEVELS: Level[]; ALL_TEAMS: string[]; ALL_PROJECTS: string[]
levelRank(level: Level): number
runStatusLabel(run: Run): RunStatusLabel
runTitle(runCode: string): string          // "Medtelligent Easy"

// students.ts
READINESS_ORDER: Readiness[]
RANKED_STUDENTS: Student[]                 // has evidence; readiness class, then overall
rankOf(student): number | null             // 1-based
sortStudents(students): Student[]          // readiness, overall, name (original dirOrder)
hasEvidence(student): boolean              // readiness is not Insufficient Evidence
isActive(student): boolean
historyNewestFirst(student): StudentRun[]
kpiScore(student, code): number | null
runKpiScore(run: StudentRun, code): number | null
roleLabel(role: Role): string
participation(run: StudentRun): { label: string; tone: Tone }   // Completed/success, In progress/info, On hold/warning, Left before end/neutral

// scoring.ts
average(values: (number | null | undefined)[]): number | null   // ignores null
FLAT_AREAS: Set<string>
SKILL_GROUPS: SkillGroup[]                 // keys of snapshot.weights
INDEX_WEIGHT_LABEL = { facilitator: "60%", index: "40%" }       // from snapshot.facilitatorWeight
comparableAssessedSkills(student): (SkillScore & { score: number })[]
strengths(student): SkillScore[]; developmentAreas(student): SkillScore[]
categoryScore(groups: GroupScores, overall: number | null, category: ScoreCategory): number | null
teamScores(student, team): { overall: number | null; groups: GroupScores; skills: { area: string; group: SkillGroup | null; score: number | null }[] } | null
overallNote(student): string
runResult(run: StudentRun): { label: string; tone: Tone }
nextStep(student): { label: string; tone: Tone }
levelProgress(student): { level: Level; optional: boolean; label: string; tone: Tone }[]   // original "stepper"

// pm.ts
PM_KPIS: string[]; pmRuns(student): StudentRun[]; pmScore(run): number | null; pmAverage(student): number | null; pmSummary(student): string

// experience.ts
EXPERIENCE_MIN_TICKETS = 3; TRACKS: Track[]
trackWork(student, track): TrackWork
areaCounts(work): string                   // "Bronze 8, Gold 7"
areaNames(work): string                    // "Bronze, Gold"
experienceOf(student): { label: "Engineering" | "Analytics" | "AI"; evidence: string }[]

// filters.ts   (see src/types/filters.ts for the meaning of each filter)
DEFAULT_FILTERS: Filters
filterRuns(filters): Run[]                  // run filters only
filterStudents(filters): Student[]          // student filters, and at least one run that passes the run filters when any is set
filterDemoScenarios(filters): LinkedDemoScenario[]
filterView(filters): { students: Student[]; runs: Run[]; demoScenarios: LinkedDemoScenario[] }
                                            // what pages use: runs are also limited to runs of the shown students when a student filter is set
isFilterSet(key: FilterKey, filters: Filters): boolean        // `category` never counts
resetFilter(key: FilterKey): Partial<Filters>                 // default value(s) of one filter

// demo.ts
interface LinkedDemoScenario extends DemoScenario { teamCode: string; liveRun: Run | null; relation: "duplicate" | "conflict" | "unverified" }
DEMO_SCENARIOS: LinkedDemoScenario[]; DEMO_CONFLICTS: LinkedDemoScenario[]

// readiness.ts
interface ReadinessRule { key: "score" | "technical" | "levels" | "blockers"; label: string; value: number | null; target: number; display: string; met: boolean; gap: string | null }
readinessRules(student): ReadinessRule[]     // the Proficient rules: score 75+, Technical 70+, Easy+Medium+Hard passed (3 of 3), no blocker
readinessGaps(students): { label: string; count: number; students: Student[] }[]     // how many assessed, not yet proficient students miss each rule; "Technical under 70", "Score under 75", "Hard not passed", ...; largest first
closestToProficient(students, limit: number): { student: Student; missing: string[] }[]   // fewest unmet rules first, then the higher score
levelFunnel(students): { label: string; count: number; note: string }[]   // Enrolled, Completed a scenario, Passed Easy, Passed Medium, Passed Hard, Proficient

// schedule.ts
schedule(run: Run): { elapsed: number; progress: number; label: "On track" | "Behind" | "Ahead"; tone: Tone; note: string } | null   // running runs only; 0-1; behind or ahead from 10 points difference; elapsed from SNAPSHOT_TIME, last day included

// progress.ts
interface ScenarioProgress { runCode: string; title: string; teamCode: string; status: { label: string; tone: Tone }; sprints: { sprint: number; index: number | null }[]; change: number | null }
scenarioProgress(student): ScenarioProgress[]   // oldest first, every run of the student; change = last minus first sprint

// kpis.ts
kpiAverages(students): { code: string; name: string; definition: string; aiRated: boolean; average: number; count: number }[]    // lowest first, only KPIs with data; PM KPIs left out

// issues.ts
interface Issue { id: string; type: IssueType; severity: IssueSeverity; owner: IssueOwner; title: string; detail: string; action: string; teamCode: string | null; runCode: string | null; students: Student[] }
findIssues(filters: Filters): Issue[]        // blockers first; uses every filter of the Issues page
OPEN_BLOCKER_COUNT: number                   // unfiltered, for the sidebar

// pivot.ts   one record per student and scenario run
type PivotField = "Team" | "Project" | "Difficulty" | "Status" | "Readiness" | "Role" | "Result" | "Started" | "Student"
type PivotMeasure = "Students" | "Scenario runs" | "KPI index" | "Scenario score" | "Technical" | "Pass rate" | "Attendance"
interface PivotCell { value: number | null; students: Student[] }
interface PivotRow { key: string; label: string; depth: 0 | 1; cells: PivotCell[]; total: PivotCell; children: PivotRow[] }
interface PivotTable { columns: string[]; rows: PivotRow[]; totals: PivotCell[]; grandTotal: PivotCell; min: number; max: number }
buildPivot(view: { students: Student[]; runs: Run[] }, rowFields: PivotField[], columnField: PivotField | null, measure: PivotMeasure): PivotTable
formatPivotValue(value: number | null, measure: PivotMeasure): string
pivotToCsv(table: PivotTable, measure: PivotMeasure): string
```

## data/ and app/ (start-up)

```ts
// data/index.ts
snapshot: Snapshot; runsByCode: Record<string, Run>; studentsById: Record<string, Student>   // set by loadSnapshot; read only after it finished
loadSnapshot(read?: ReadData): Promise<void>   // loads public/data/*.json once; a failed load can be tried again
// data/snapshot.ts
readSnapshot(read?: ReadData): Promise<Snapshot>   // reads all files in parallel, then maps them
// app/startup.ts
dataReady(): Promise<unknown>                  // data + font (max 400 ms); every page waits for it before its code loads
// app/router.ts
preloadAllRoutes(): Promise<void>              // loads the code of every page in the background
```

## store/

```ts
useFilterStore.ts // Zustand: filters per page  Each page keeps its own filters.
usePageFilters.ts // usePageFilters(page: PageKey): { filters: Filters; isFiltered: boolean; setFilter<K extends keyof Filters>(key: K, value: Filters[K]): void; reset(): void }
// isFiltered ignores `category`, looks only at PAGE_FILTERS[page].all; setFilter for "period" does not exist, set from and to
useViewStore.ts // { scenarioKey: string | null; shortlist: string; trustTab: string; profileTab: string; talentSort: TableSort; compareIds: string[] | null; set(patch): void }  defaults: null, "Highest-performing", "gaps", "overview", null, null
useChatStore.ts // { messages: { id: number; author: "user" | "assistant"; text: string; note?: string }[]; ask(question: string): void }
usePreferencesStore.ts // { theme: "light" | "dark"; sidebarOpen: boolean; toggleTheme(): void; setSidebarOpen(open: boolean): void }
```

## components/text

```tsx
<Text variant?="body" | "strong" | "muted" | "caption" | "value" tone?={Tone} as?="p" | "span" | "div" title? truncate?>   // default body, "p"
<Heading level?="page" | "name" | "section" | "sub">   // h1, h2, h2, h3; default section
```

## components/badges

```tsx
<TonePill tone children dot? icon?={LucideIcon} title? to?={route} href?={external url}>   // dot: coloured dot + normal text, no fill. Without dot: quiet tag with a neutral or tone fill, rounded-md
<ScoreBadge value={number | null} digits?={0} title?>         // null -> neutral "n/a", title "No evidence yet"
<ReadinessBadge readiness reason?={string}>   // reason shows on hover   <LevelBadge level>  // plain muted text   <RunStatusBadge run={Run}>
<PmBadge student>            // renders nothing without PM runs; title = pmSummary
<DemoBadge children?="DEMO">
```

## components/cards

```tsx
<SectionCard title? description? info? action? children scroll? resetKey?={string} fill? variant?="default" | "demo">
  // description = facts only, always visible. info = explanation behind an info icon next to the title. scroll: inner scroll in fit mode; goes back to the top when resetKey changes. fill: content grows to fill the card height (charts)
<KpiCard label value={ReactNode} total?={number} note?={ReactNode} info?={ReactNode} tone?={Tone}>   // total -> small " / 44"; tone -> dot before the label; info -> info icon after the label
```

## components/entities

```tsx
<TextLink to children>   // every in-app text link; StudentLink and TeamLink use it
<StudentAvatar name size?="xs" | "sm" | "lg" active?={boolean}>   // active: halo around the picture (blue running, grey not)
<StudentLink student>   <TeamLink code>   <TeamLinks codes>
<StudentPicker label students={Student[]} value={Student | null} icon? onChange(student: Student)>   // button that opens a searchable list; value null shows "add"
<IconLink icon={LucideIcon} label to={string | null}>   // icon button that links; label on hover; disabled when to is null
```

## components/data-display

```tsx
// dataColumn.ts
interface DataColumn<Row> { key: string; header: string; title?: string; align?: "left" | "right"; nowrap?: boolean; wide?: boolean; cell(row: Row, index: number): ReactNode;
  sortValue?(row: Row): string | number | null;   // makes the header a sort button; null is always last
  sortFirst?: "asc" | "desc" }                     // direction of the first press; default "desc" for right-aligned columns, else "asc"
type TableSort = { key: string; direction: "asc" | "desc" } | null    // null = the order of `rows`
// tableSort.ts: sortRows(rows, columns, sort): Row[]
<DataTable columns={DataColumn<Row>[]} rows={Row[]} rowKey={(row) => string} emptyText? sort?={TableSort} onSortChange?={(sort: TableSort) => void} defaultSort?={TableSort}>
   // without sort/onSortChange it keeps its own state. Press: first direction, other direction, back to the order of `rows`
<FactGrid facts={{ label: string; value: ReactNode; detail?: ReactNode; title?: string }[]} columns?={2 | 3 | 4} compact?>  // value, label, detail
<ProgressRow label={ReactNode} hint?={string} value={number | null} display?={ReactNode} tone?="info" size?="thin" | "thick" | "fill">  // value 0-100; display defaults to the rounded number or NotAvailable
<ItemList children emptyText?>   <ItemRow title={ReactNode} detail?={ReactNode} trailing?={ReactNode}>
<SelectableRow title={ReactNode} detail?={ReactNode} trailing?={ReactNode} selected onSelect>
<BulletList items={ReactNode[]}>   <EmptyState children>   <NotAvailable children?="n/a" title?>
<Disclosure title={string} defaultOpen? children>
<SegmentedControl<T extends string> label={string} options={{ value: T; label: string }[]} value onChange(value: T)>  // label = aria-label
<TabView<T extends string> label tabs={{ value: T; label: string }[]} value onChange(value: T) resetKey?={string} toEdge? children>
   // tab list plus the panel of the open tab; the panel is a `@container`, scrolls in fit mode, and goes back to the top when value or resetKey changes
<TargetRow label={string} value={number | null} target={number} max?={100} display={string} met={boolean}>   // bar with a mark at the target; success when met, info when not
<OptionMenu<T extends string> label={string} hideLabel? options={{ value: T; label: string; count?: number; hint?: string }[]} value onChange(value: T)>   // button "label: current" that opens a list
<ToneLegend items={{ label: string; tone: Tone }[]}>
<KpiBars student codes={string[]} compact?>   // KPI scores as bars, best first; the definition is behind the info icon
<MultiPicker label groups={{ value: string; items: { value: string; label: string; hint?: string }[] }[]} value={string[]} onChange>   // button that opens a searchable list with ticks; empty = all
<SkillList skills={SkillScore[]} emptyText>  // area, "group · weight% · KPIs ...", ScoreBadge
<IconFact icon={LucideIcon} children>     // icon + inline content
<InfoTip label={string} children>         // info icon; the explanation opens on hover, focus or tap
<StatusDot tone={Tone} label?={string}>   // small coloured dot; label shows on hover and to screen readers
```

## components/charts

Every chart has a required `label: string`, its accessible name: the title of its card.
All fill their parent's height and width. `height?: "fill" | "sm" | "md" | "lg"` (default "fill"; sm 11rem, md 15rem, lg 19rem; fill has a minimum of 9rem).

```tsx
<CategoryBarChart data={{ label: string; value: number | null; tone: Tone; tooltip?: string }[]} layout?="vertical" | "horizontal" max?={number} unit?={string} height?>
   // layout "vertical" = upright bars. max sets the axis 0..max. tooltip replaces the text in the tooltip
<SeriesBarChart data={{ label: string; values: Record<string, number | null> }[]} series={{ key: string; label: string; tone: Tone }[]} stacked? layout?="vertical" | "horizontal" max? hideCategories? height?>
   // bars fill the card: visible gap 10-20px, down to 4px when there are many
<DonutChart data={{ label: string; value: number; tone: Tone }[]} height?>              // legend at the right with counts, total in the middle
<SkillRadarChart data={{ label: string; value: number | null }[]} height?>              // 0-100, null = gap
```

Series keys must be safe CSS names (`run0`, `active`).

## components/visuals

```tsx
<SkillMatrix columns={{ key: string; label: string; title?: string }[]} groups={{ title: ReactNode; rows: { key: string; label: ReactNode; values: (number | null)[] }[] }[]}>
<RubricMatrix columns={{ key: string; label: string; detail: string; summary: string | null }[]} rows={{ name: string; cells: ({ level: string; tone: Tone; title?: string } | null)[] }[]}>
   // square cells (size-10); one block per group, blocks sit next to each other and wrap, so the full width is used; column names on each block
<SprintProgress rows={ScenarioProgress[]}>     // one row per scenario; sprints run left to right in equal columns, each a horizontal bar 0-100 with its value; the change at the end
<ScheduleRow label={ReactNode} schedule={NonNullable<ReturnType<typeof schedule>>} note?={string}>   // progress bar with a mark for the time elapsed, and the status in words
<FunnelSteps steps={{ label: string; count: number; note?: string }[]}>   // horizontal bars from the left, share of the first step, count and percent
<Timeline rows={{ key: string; label: ReactNode; start: number; end: number; progress: number; tone: Tone; title?: string }[]} now={number}>   // times in ms; ticks and axis inside
<KanbanColumn title={string} count={ReactNode} children isEmpty>
<KanbanCard title={ReactNode} children variant?="default" | "demo" progress?={number}>   // progress 0-1 draws a bar
<LevelStepper steps={ReturnType<typeof levelProgress>} direction?="auto" | "vertical">   // vertical: one full-width row per level that shares the free height
<StudentCard student>           // directory card, whole card is a link
<ChatThread messages={{ id: number; author: "user" | "assistant"; text: string; note?: string }[]}>   // scrolls to the newest
<ChatComposer placeholder label onSend(text: string)>
<SuggestionList suggestions={string[]} onSelect(text: string)>
```

## components/motion

```tsx
<AnimatedNumber value={number | null} digits?={0} suffix?={string}>        // rolls to a new value; null -> NotAvailable; screen readers get the final value only
<SwapView viewKey={string} direction?={1 | -1 | 0} grow? children>               // old content leaves, new content comes in from the other side, height follows; 0 = up and down
<MotionList items={T[]} itemKey={(item) => string} render={(item, index) => ReactNode} className?={string} as?="ul" | "div">   // items enter one after another, leave, and change place
<Reveal index?={number} children className?={string}>                      // a card rises into place on the first load of a page
<GrowBar percent={number} tone={Tone} className?={string} children?>       // the filled part of any bar
<Pressable children className?={string}>                                  // press feedback for cards and rows that are links or buttons
<TravelHighlight id={string} className?={string}>                         // the shared highlight behind a chosen option (Motion layoutId)
<SharedElement name={string} active={boolean} children className?>         // gives the element a view-transition-name while `active`
// useOpenTransition.ts: useOpenTransition(to: string): boolean             // true while navigating to or back from `to`; pass it to SharedElement
// Names: `student-photo`, `student-name`, `student-score`, `team-title`, `team-score`
```

## components/skeletons

```tsx
<PageSkeleton page={PageKey}>        // shape of a page while its data loads; used as the router fallback
<SkeletonCard body="kpi" | "person" | "columns" | "bars" | "donut" | "rows" | "cells" count? className?>
// skeletonLayouts.ts: SKELETON_LAYOUTS: Record<PageKey, SkeletonRow[]>   one entry per page, same grid as the page
```

## components/filters and components/layout

```tsx
<FilterBar page={PageKey} summary?={string} children?>   // quick filters, "Filters" button + panel, chips, summary, "Clear all"; children = extra controls (sorting)
<PageLayout page={PageKey} filterSummary?={string} notes?={ReactNode[]} title?={string} controls?={ReactNode} toolbar?={ReactNode} className?={string} children>
   // PageHeader, then a StickyToolbar with FilterBar (controls go in it) or `toolbar` on pages without filters, then the body grid (className = grid classes)
<PageHeader page={PageKey} title? notes?={ReactNode[]} children?>   // title; notes and the page question sit behind an info icon; children on the right
<StickyToolbar children>       // sticky top bar of a page, stays while the page scrolls
<Toolbar children>             // bar of controls for a page without filters
<SampleMark>                   // "Sample data" or the snapshot date, in the page header
<AppShell>                     // sidebar + <Outlet />
// useOpenBlockerCount(): number   // open blockers for the sidebar; 0 until the data is loaded
```
