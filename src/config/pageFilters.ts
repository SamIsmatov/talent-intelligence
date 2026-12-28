import type { FilterKey, PageKey } from "@/types"

export interface PageFilterConfig {
  /** always visible in the bar, two or three at most */
  quick: FilterKey[]
  /** everything the page can filter, shown in the panel; includes the quick ones */
  all: FilterKey[]
}

const RUN_FILTERS: FilterKey[] = ["teams", "projects", "levels", "statuses", "period", "assessment"]
const STUDENT_FILTERS: FilterKey[] = [
  "readiness",
  "activity",
  "roles",
  "experience",
  "passedLevels",
  "nextSteps",
  "marks",
]
const SCORE_FILTERS: FilterKey[] = ["category", "score", "coverage"]
const NONE: PageFilterConfig = { quick: [], all: [] }

/** A filter listed here must change every card on that page. */
export const PAGE_FILTERS: Record<PageKey, PageFilterConfig> = {
  overview: {
    quick: ["teams", "period"],
    all: [...RUN_FILTERS, "readiness", "activity", "roles", "experience", ...SCORE_FILTERS],
  },
  issues: {
    quick: ["search", "severities", "owners"],
    all: ["search", "severities", "issueTypes", "owners", "teams", "projects", "levels", "statuses"],
  },
  students: {
    quick: ["search", "teams", "readiness"],
    all: ["search", ...STUDENT_FILTERS, ...SCORE_FILTERS, "teams", "projects", "levels", "period"],
  },
  profile: NONE,
  talent: {
    quick: ["search", "readiness", "category"],
    all: ["search", ...STUDENT_FILTERS, ...SCORE_FILTERS, "teams", "projects", "levels"],
  },
  compare: NONE,
  scenarios: {
    quick: ["projects", "levels", "statuses"],
    all: [...RUN_FILTERS, "facilitatorScore"],
  },
  teams: {
    quick: ["teams", "projects"],
    all: [
      "teams",
      "projects",
      "levels",
      "statuses",
      "period",
      "readiness",
      "activity",
      "roles",
      "category",
      "score",
    ],
  },
  pipeline: {
    quick: ["statuses", "levels", "period"],
    all: RUN_FILTERS,
  },
  explore: {
    quick: ["teams", "projects", "period"],
    all: [...RUN_FILTERS, ...STUDENT_FILTERS, ...SCORE_FILTERS],
  },
  assistant: NONE,
  trust: {
    quick: ["search", "teams"],
    all: ["search", ...RUN_FILTERS, "readiness", "marks", "coverage"],
  },
}
