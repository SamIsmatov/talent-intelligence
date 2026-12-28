import { describe, expect, it } from "vitest"
import { paths } from "@/config/paths"
import { isDetailPath, normalizeNavPath, parentSectionPath, resolveNavDirection } from "./navDirection"

describe("navDirection", () => {
  it("normalizes trailing slashes", () => {
    expect(normalizeNavPath("/students/")).toBe("/students")
    expect(normalizeNavPath("/")).toBe("/")
    expect(normalizeNavPath("")).toBe("/")
  })

  it("identifies detail routes and parent sections", () => {
    expect(isDetailPath("/students/s01")).toBe(true)
    expect(isDetailPath("/teams/T01")).toBe(true)
    expect(isDetailPath("/students")).toBe(false)
    expect(parentSectionPath("/students/s01")).toBe(paths.students)
    expect(parentSectionPath("/teams/T01")).toBe(paths.teams)
    expect(parentSectionPath("/overview")).toBeNull()
  })

  it("resolves menu down and up by sidebar order", () => {
    expect(resolveNavDirection(paths.overview, paths.issues)).toBe("down")
    expect(resolveNavDirection(paths.overview, paths.trust)).toBe("down")
    expect(resolveNavDirection(paths.trust, paths.overview)).toBe("up")
    expect(resolveNavDirection(paths.explore, paths.students)).toBe("up")
  })

  it("resolves open and close around detail pages", () => {
    expect(resolveNavDirection(paths.students, paths.student("s01"))).toBe("open")
    expect(resolveNavDirection(paths.overview, paths.student("s01"))).toBe("open")
    expect(resolveNavDirection(paths.teams, paths.team("T01"))).toBe("open")
    expect(resolveNavDirection(paths.student("s01"), paths.students)).toBe("close")
    expect(resolveNavDirection(paths.team("T01"), paths.teams)).toBe("close")
    expect(resolveNavDirection(paths.student("s01"), paths.overview, true)).toBe("close")
  })

  it("returns null for same-page transitions", () => {
    expect(resolveNavDirection(paths.students, paths.students)).toBeNull()
    expect(resolveNavDirection("/students/", "/students")).toBeNull()
  })
})
