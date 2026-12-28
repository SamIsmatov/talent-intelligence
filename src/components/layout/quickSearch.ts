import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react"
import { paths } from "@/config/paths"
import { SECTION_GROUPS } from "@/config/sections"
import { snapshot } from "@/data"
import { DEMO_SCENARIOS } from "@/domain/demo"
import { ALL_TEAMS, runStatusLabel } from "@/domain/runs"
import { plural } from "@/lib/format"

export type QuickSearchKind = "Page" | "Student" | "Team" | "Scenario"

export interface QuickSearchItem {
  id: string
  kind: QuickSearchKind
  label: string
  hint: string
  keywords: string
  path: string
  scenarioKey?: string
}

const BOUNDARY = /[\s\-_/.:]/
const SEARCH_ROW_HEIGHT = 36
const SEARCH_ROW_GAP = 4
export const SEARCH_ROW_STRIDE = SEARCH_ROW_HEIGHT + SEARCH_ROW_GAP
const SEARCH_LIST_PAD = 4

function scoreText(text: string, query: string): number {
  const lower = text.toLowerCase()
  let cursor = 0
  let total = 0
  let streak = 0

  for (let i = 0; i < query.length; i++) {
    const at = lower.indexOf(query[i], cursor)
    if (at < 0) return -1
    streak = at === cursor && i > 0 ? streak + 1 : 0
    total += 2 + streak * 4
    if (at === 0) total += 12
    else if (BOUNDARY.test(lower[at - 1])) total += 8
    cursor = at + 1
  }

  return total
}

export function rankSearchItems(items: readonly QuickSearchItem[], query: string): QuickSearchItem[] {
  const q = query.trim().toLowerCase()
  if (!q) return [...items]

  const scored: { item: QuickSearchItem; score: number; order: number }[] = []

  for (let i = 0; i < items.length; i++) {
    const item = items[i]
    const direct = scoreText(item.label, q)
    const aliased = item.keywords ? scoreText(item.keywords, q) - 3 : -1
    const best = Math.max(direct, aliased)
    if (best < 0) continue
    scored.push({ item, score: best - item.label.length * 0.05, order: i })
  }

  scored.sort((a, b) => b.score - a.score || a.order - b.order)
  return scored.map((entry) => entry.item)
}

export function buildQuickSearchItems(): QuickSearchItem[] {
  const pages: QuickSearchItem[] = SECTION_GROUPS.flatMap((group) => group.sections).map((section) => ({
    id: `page:${section.page}`,
    kind: "Page",
    label: section.title,
    hint: "Page",
    keywords: `${section.page} ${section.question}`,
    path: section.path,
  }))

  const students: QuickSearchItem[] = snapshot.students.map((student) => ({
    id: `student:${student.id}`,
    kind: "Student",
    label: student.name,
    hint: `${student.currentTeam} · ${student.readiness}`,
    keywords: `${student.teams.join(" ")} ${student.github ?? ""} ${student.readiness}`,
    path: paths.student(student.id),
  }))

  const teams: QuickSearchItem[] = ALL_TEAMS.map((team) => {
    const memberCount = snapshot.students.filter((student) => student.currentTeam === team).length
    const runCount = snapshot.runs.filter((run) => run.teamCode === team).length
    return {
      id: `team:${team}`,
      kind: "Team",
      label: `Team ${team}`,
      hint: `${plural(memberCount, "member")} · ${plural(runCount, "run")}`,
      keywords: `${team} team`,
      path: paths.team(team),
    }
  })

  const liveScenarios: QuickSearchItem[] = snapshot.runs.map((run) => ({
    id: `run:${run.code}`,
    kind: "Scenario",
    label: `${run.project} ${run.level} · ${run.teamCode}`,
    hint: `${runStatusLabel(run)} · ${run.code}`,
    keywords: `${run.code} ${run.name} ${run.title} ${run.project} ${run.level} ${run.teamCode}`,
    path: paths.scenarios,
    scenarioKey: run.code,
  }))

  const demoScenarios: QuickSearchItem[] = DEMO_SCENARIOS.filter(
    (scenario) => scenario.relation !== "duplicate",
  ).map((scenario) => ({
    id: `demo:${scenario.id}`,
    kind: "Scenario",
    label: `${scenario.project} ${scenario.level} · ${scenario.teamCode}`,
    hint: `DEMO · ${scenario.status}`,
    keywords: `demo ${scenario.id} ${scenario.project} ${scenario.level} ${scenario.teamCode}`,
    path: paths.scenarios,
    scenarioKey: scenario.id,
  }))

  return [...pages, ...students, ...teams, ...liveScenarios, ...demoScenarios]
}

export function useQuickSearchList(
  items: readonly QuickSearchItem[],
  onSelect: (item: QuickSearchItem) => void,
) {
  const [query, setQuery] = useState("")
  const [pinned, setPinned] = useState<string | null>(null)
  const [glides, setGlides] = useState(false)

  const listRef = useRef<HTMLUListElement>(null)
  const pointerRef = useRef({ x: -1, y: -1 })

  const results = useMemo(() => rankSearchItems(items, query), [items, query])
  const activeId = results.some((item) => item.id === pinned) ? pinned : (results[0]?.id ?? null)
  const activeIndex = results.findIndex((item) => item.id === activeId)

  const reset = useCallback(() => {
    setQuery("")
    setPinned(null)
    setGlides(false)
    if (listRef.current) listRef.current.scrollTop = 0
  }, [])

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = 0
  }, [query])

  const reveal = (index: number) => {
    const list = listRef.current
    const row = list?.querySelector<HTMLElement>(`[data-row-index="${index}"]`)
    if (!list || !row) return
    const top = row.offsetTop - SEARCH_LIST_PAD
    const bottom = row.offsetTop + row.offsetHeight + SEARCH_LIST_PAD
    if (top < list.scrollTop) list.scrollTop = top
    else if (bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = bottom - list.clientHeight
    }
  }

  const jump = (index: number) => {
    if (results.length === 0) return
    const next = Math.max(0, Math.min(results.length - 1, index))
    setGlides(true)
    setPinned(results[next].id)
    reveal(next)
  }

  const move = (delta: number) => {
    if (results.length === 0) return
    const from = activeIndex < 0 ? 0 : activeIndex
    jump((from + delta + results.length) % results.length)
  }

  const updateQuery = (value: string) => {
    setGlides(false)
    setQuery(value)
  }

  const handlePointerMove = (id: string, event: PointerEvent) => {
    const { x, y } = pointerRef.current
    if (event.clientX === x && event.clientY === y) return
    pointerRef.current = { x: event.clientX, y: event.clientY }
    if (id !== activeId) {
      setGlides(true)
      setPinned(id)
    }
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault()
      move(1)
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      move(-1)
    } else if (event.key === "Home") {
      event.preventDefault()
      jump(0)
    } else if (event.key === "End") {
      event.preventDefault()
      jump(results.length - 1)
    } else if (event.key === "Enter") {
      event.preventDefault()
      const target = results.find((item) => item.id === activeId)
      if (target) onSelect(target)
    }
  }

  return {
    query,
    updateQuery,
    reset,
    results,
    activeId,
    activeIndex,
    glides,
    listRef,
    handlePointerMove,
    handleKeyDown,
  }
}
