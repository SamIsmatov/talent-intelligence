import type { Run } from "@/types"
import type { RawRun } from "../rawTypes"

export function mapRun(raw: RawRun): Run {
  return {
    code: raw["Run Code"],
    name: raw["Run Name"],
    status: raw["Run Status"],
    start: raw["Run Start"],
    end: raw["Run End"],
    sprintCount: raw["Run Sprint Count"],
    currentSprint: raw["Run Current Sprint"],
    studentCount: raw.Students,
    progress: raw["Pct Done"],
    daysLeft: raw["Days Left"],
    goalsMet: raw["Goal Met"],
    predictability: raw.Predictability,
    facilitatorScore: raw.Facilitator,
    criteriaPercent: raw["Criterion Pct"],
    attendance: raw.Attendance,
    kpiIndex: raw["KPI Index"],
    project: raw["Lab Name"],
    level: raw["Level Name"],
    plannedWeeks: raw["Level Duration Weeks"],
    title: raw["Scenario Title"] ?? "",
    description: raw["Scenario Description"] ?? "",
    teamCode: raw["Team Code"],
    ticketCount: raw.Tickets ?? 0,
    unassignedTicketCount: raw.Unassigned ?? 0,
  }
}
