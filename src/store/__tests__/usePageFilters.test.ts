import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { PAGE_FILTERS } from "@/config/pageFilters"
import { DEFAULT_FILTERS, filterView } from "@/domain/filters"
import { findIssues } from "@/domain/issues"
import { useFilterStore } from "@/store/useFilterStore"
import type { usePageFilters as usePageFiltersHook } from "@/store/usePageFilters"
import { useViewStore } from "@/store/useViewStore"
import type { FilterKey, Filters, PageKey } from "@/types"

const SAMPLE_CHANGES: Partial<Record<FilterKey, Partial<Filters>>> = {
  teams: { teams: ["T01"] },
  projects: { projects: ["Medtelligent"] },
  levels: { levels: ["Hard"] },
  statuses: { statuses: ["Running"] },
  period: { from: "2026-12-01", to: "2026-12-31" },
  assessment: { assessment: "Waiting" },
  facilitatorScore: { facilitatorScore: [80, 100] },
  readiness: { readiness: ["Proficient"] },
  activity: { activity: "Active" },
  roles: { roles: ["Project manager"] },
  experience: { experience: ["AI"] },
  passedLevels: { passedLevels: ["Easy", "Medium"] },
  nextSteps: { nextSteps: ["Retake"] },
  marks: { marks: "Pending" },
  score: { score: [75, 100] },
  coverage: { coverage: [50, 100] },
}

const ISSUE_FILTER_CHANGES: Partial<Record<FilterKey, Partial<Filters>>> = {
  ...SAMPLE_CHANGES,
  search: { search: "Meetings" },
  severities: { severities: ["Blocker"] },
  issueTypes: { issueTypes: ["Behind schedule"] },
  owners: { owners: ["Project manager"] },
}

describe("store", () => {
  beforeEach(() => {
    useFilterStore.setState({ filtersByPage: {} })
    useViewStore.setState({
      scenarioKey: null,
      shortlist: "Highest-performing",
      trustTab: "gaps",
      profileTab: "overview",
      talentSort: null,
      compareIds: null,
    })
  })

  it("usePageFilters checks PAGE_FILTERS[page].all and ignores category", async () => {
    vi.resetModules()
    vi.doMock("zustand", async () => {
      const { createStore } = await import("zustand/vanilla")
      return {
        create: <T>(initializer: import("zustand/vanilla").StateCreator<T>) => {
          const api = createStore(initializer)
          const useBoundStore = <U>(selector?: (state: T) => U) =>
            selector ? selector(api.getState()) : api.getState()
          return Object.assign(useBoundStore, api)
        },
      }
    })

    await import("@/data/testSetup") // the reset also emptied the data
    const { usePageFilters } = await import("@/store/usePageFilters")

    const renderPageFilters = (page: PageKey) => {
      const holder: { value?: ReturnType<typeof usePageFiltersHook> } = {}
      function Probe() {
        holder.value = usePageFilters(page)
        return null
      }
      renderToStaticMarkup(createElement(Probe))
      if (!holder.value) throw new Error("Probe did not render")
      return holder.value
    }

    const initial = renderPageFilters("talent")
    expect(initial.isFiltered).toBe(false)

    initial.setFilter("category", "Technical")
    expect(renderPageFilters("talent").isFiltered).toBe(false)

    // A filter outside PAGE_FILTERS.pipeline.all does not mark pipeline as filtered
    renderPageFilters("pipeline").setFilter("readiness", ["Proficient"])
    expect(renderPageFilters("pipeline").isFiltered).toBe(false)

    renderPageFilters("pipeline").setFilter("statuses", ["Running"])
    expect(renderPageFilters("pipeline").isFiltered).toBe(true)

    renderPageFilters("pipeline").reset()
    expect(renderPageFilters("pipeline").isFiltered).toBe(false)
    expect(renderPageFilters("pipeline").filters).toEqual(DEFAULT_FILTERS)

    vi.doUnmock("zustand")
    vi.resetModules()
  })

  it("every key in PAGE_FILTERS[page].all works against filterView and findIssues", () => {
    const baseView = filterView(DEFAULT_FILTERS)
    const baseIssues = findIssues(DEFAULT_FILTERS)
    const ignored = new Set<FilterKey>(["search", "severities", "issueTypes", "owners", "category"])

    for (const [page, config] of Object.entries(PAGE_FILTERS)) {
      for (const key of config.all) {
        if (page === "issues") {
          const patch = ISSUE_FILTER_CHANGES[key]
          expect(patch, `missing issue filter sample for ${key}`).toBeDefined()
          const next = findIssues({ ...DEFAULT_FILTERS, ...patch })
          expect(next.length, `issues.${key} should change findIssues`).not.toBe(baseIssues.length)
          continue
        }
        if (ignored.has(key)) continue
        const patch = SAMPLE_CHANGES[key]
        expect(patch, `missing sample patch for ${page}.${key}`).toBeDefined()
        const next = filterView({ ...DEFAULT_FILTERS, ...patch })
        const changed =
          next.students.length !== baseView.students.length || next.runs.length !== baseView.runs.length
        expect(changed, `${page}.${key} should change filterView`).toBe(true)
      }
    }
  })

  it("useViewStore exposes talentSort and compareIds with null defaults", () => {
    const state = useViewStore.getState()
    expect(state.scenarioKey).toBeNull()
    expect(state.shortlist).toBe("Highest-performing")
    expect(state.trustTab).toBe("gaps")
    expect(state.profileTab).toBe("overview")
    expect(state.talentSort).toBeNull()
    expect(state.compareIds).toBeNull()

    state.set({ talentSort: { key: "overall", direction: "desc" }, compareIds: ["s1", "s2"] })
    expect(useViewStore.getState().talentSort).toEqual({ key: "overall", direction: "desc" })
    expect(useViewStore.getState().compareIds).toEqual(["s1", "s2"])
  })
})
