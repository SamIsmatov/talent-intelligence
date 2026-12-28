import { describe, expect, it } from "vitest"
import { studentsById } from "@/data"
import { scenarioProgress } from "@/domain/progress"

describe("progress", () => {
  it("lists every run oldest first with sprint change from first to last sprint", () => {
    const s1Progress = scenarioProgress(studentsById.s1)
    expect(s1Progress.map((item) => item.runCode)).toEqual([
      "SAMPLE-MED-EASY-T01",
      "SAMPLE-PHA-MEDIUM-T01",
      "SAMPLE-KEN-HARD-T01",
      "SAMPLE-AI -AI-T01",
    ])
    expect(s1Progress[0].title).toBe("Medtelligent Easy")
    expect(s1Progress[0].teamCode).toBe("T01")
    expect(s1Progress[0].status).toEqual({ label: "Passed", tone: "success" })
    expect(s1Progress[0].change).toBe(10.3)
    expect(s1Progress[2].change).toBe(7.4)
  })

  it("returns null change when fewer than two sprints have scores and maps active, awaiting, and on-hold statuses", () => {
    const s2Progress = scenarioProgress(studentsById.s2)
    const activeEntry = s2Progress.find((item) => item.runCode === "SAMPLE-AI -AI-T03")
    expect(activeEntry?.status).toEqual({ label: "In progress", tone: "info" })
    expect(activeEntry?.change).toBeNull()

    const s14Progress = scenarioProgress(studentsById.s14)
    const onHoldEntry = s14Progress.find((item) => item.runCode === "SAMPLE-PHA-HARD-T05")
    expect(onHoldEntry?.status).toEqual({ label: "On hold", tone: "warning" })
    expect(onHoldEntry?.change).toBeNull()

    const s16Progress = scenarioProgress(studentsById.s16)
    const awaitingEntry = s16Progress.find((item) => item.runCode === "SAMPLE-NOR-MEDIUM-T04")
    expect(awaitingEntry?.status).toEqual({ label: "Awaiting assessment", tone: "warning" })

    const s9Progress = scenarioProgress(studentsById.s9)
    const leftEarlyEntry = s9Progress.find((item) => item.runCode === "SAMPLE-KEN-MEDIUM-T02")
    expect(leftEarlyEntry?.status).toEqual({ label: "Left before end", tone: "neutral" })
  })
})
