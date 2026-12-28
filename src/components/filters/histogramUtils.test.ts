import { describe, expect, it } from "vitest"
import { buildHistogram, clampRange } from "./histogramUtils"

describe("histogramUtils", () => {
  it("counts values into equal bins and includes max in the final bin", () => {
    expect(buildHistogram([0, 10, 49, 50, 100], 0, 100, 10)).toEqual([1, 1, 0, 0, 1, 1, 0, 0, 0, 1])
  })

  it("returns zeroes for empty data", () => {
    expect(buildHistogram([], 0, 100, 5)).toEqual([0, 0, 0, 0, 0])
  })

  it("clamps values within bounds", () => {
    expect(clampRange(-5, 0, 100)).toBe(0)
    expect(clampRange(120, 0, 100)).toBe(100)
    expect(clampRange(42, 0, 100)).toBe(42)
  })
})
