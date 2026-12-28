import { describe, expect, it } from "vitest"
import { paths } from "@/config/paths"
import { buildQuickSearchItems, rankSearchItems } from "./quickSearch"

describe("quickSearch", () => {
  const items = buildQuickSearchItems()

  it("indexes pages, students, teams and scenarios", () => {
    const kinds = new Set(items.map((item) => item.kind))
    expect(kinds).toEqual(new Set(["Page", "Student", "Team", "Scenario"]))
    expect(items.some((item) => item.kind === "Page" && item.path === paths.explore)).toBe(true)
    expect(items.some((item) => item.kind === "Scenario" && Boolean(item.scenarioKey))).toBe(true)
  })

  it("returns all items when query is empty and ranks direct matches first", () => {
    expect(rankSearchItems(items, "")).toHaveLength(items.length)
    const exploreMatches = rankSearchItems(items, "explore")
    expect(exploreMatches[0]?.path).toBe(paths.explore)
  })

  it("filters out non-matching items", () => {
    expect(rankSearchItems(items, "zzzz-not-found")).toEqual([])
  })
})
