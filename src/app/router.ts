import { createElement, type ComponentType } from "react"
import { createHashRouter, Navigate } from "react-router-dom"
import { AppShell } from "@/components/layout/AppShell"
import { PageSkeleton } from "@/components/skeletons/PageSkeleton"
import { paths } from "@/config/paths"
import type { PageKey } from "@/types"
import { RouteError } from "./RouteError"
import { guardViewTransitions } from "./transitionGuard"
import { dataReady } from "./startup"
import { normalizeNavPath, resolveNavDirection, setDocumentNav } from "./navDirection"

type LazyComponentModule = { Component: ComponentType }

function memoLoad(loader: () => Promise<LazyComponentModule>): () => Promise<LazyComponentModule> {
  let pending: Promise<LazyComponentModule> | null = null
  return () => {
    if (!pending) {
      pending = dataReady()
        .then(loader)
        .catch((error) => {
          pending = null
          throw error
        })
    }
    return pending
  }
}

const loadOverview = memoLoad(() =>
  import("@/features/overview/OverviewPage").then((module) => ({ Component: module.OverviewPage })),
)
const loadIssues = memoLoad(() =>
  import("@/features/issues/IssuesPage").then((module) => ({ Component: module.IssuesPage })),
)
const loadStudents = memoLoad(() =>
  import("@/features/students/StudentsPage").then((module) => ({ Component: module.StudentsPage })),
)
const loadStudentProfile = memoLoad(() =>
  import("./StudentProfileRoute").then((module) => ({ Component: module.StudentProfileRoute })),
)
const loadCompare = memoLoad(() =>
  import("@/features/compare/ComparePage").then((module) => ({ Component: module.ComparePage })),
)
const loadScenarios = memoLoad(() =>
  import("@/features/scenarios/ScenariosPage").then((module) => ({ Component: module.ScenariosPage })),
)
const loadTeams = memoLoad(() =>
  import("@/features/teams/TeamsPage").then((module) => ({ Component: module.TeamsPage })),
)
const loadPipeline = memoLoad(() =>
  import("@/features/pipeline/PipelinePage").then((module) => ({ Component: module.PipelinePage })),
)
const loadTalent = memoLoad(() =>
  import("@/features/talent/TalentPage").then((module) => ({ Component: module.TalentPage })),
)
const loadExplore = memoLoad(() =>
  import("@/features/explore/ExplorePage").then((module) => ({ Component: module.ExplorePage })),
)
const loadAssistant = memoLoad(() =>
  import("@/features/assistant/AssistantPage").then((module) => ({ Component: module.AssistantPage })),
)
const loadTrust = memoLoad(() =>
  import("@/features/trust/TrustPage").then((module) => ({ Component: module.TrustPage })),
)

const PRELOADERS: Record<string, () => Promise<LazyComponentModule>> = {
  [paths.overview]: loadOverview,
  [paths.issues]: loadIssues,
  [paths.students]: loadStudents,
  [paths.compare]: loadCompare,
  [paths.scenarios]: loadScenarios,
  [paths.teams]: loadTeams,
  [paths.pipeline]: loadPipeline,
  [paths.talent]: loadTalent,
  [paths.explore]: loadExplore,
  [paths.assistant]: loadAssistant,
  [paths.trust]: loadTrust,
}

export function preloadRoute(path: string): void {
  const normalized = normalizeNavPath(path)
  if (normalized.startsWith(`${paths.students}/`)) {
    void loadStudentProfile()
    return
  }
  if (normalized.startsWith(`${paths.teams}/`)) {
    void loadTeams()
    return
  }
  const loader = PRELOADERS[normalized]
  if (loader) {
    void loader()
  }
}

/** Fetches the code of every page in the background, so later page changes are instant. */
export async function preloadAllRoutes(): Promise<void> {
  await dataReady()
  await Promise.all([...Object.values(PRELOADERS), loadStudentProfile].map((load) => load()))
}

const pageRoute = (path: string, page: PageKey, lazy: () => Promise<LazyComponentModule>) => ({
  path,
  lazy,
  HydrateFallback: () => createElement(PageSkeleton, { page }),
})

guardViewTransitions()

export const router = createHashRouter([
  {
    path: "/",
    Component: AppShell,
    ErrorBoundary: RouteError,
    children: [
      { index: true, element: createElement(Navigate, { to: paths.overview, replace: true }) },
      pageRoute(paths.overview, "overview", loadOverview),
      pageRoute(paths.issues, "issues", loadIssues),
      pageRoute(paths.students, "students", loadStudents),
      pageRoute(`${paths.students}/:studentId`, "profile", loadStudentProfile),
      pageRoute(paths.compare, "compare", loadCompare),
      pageRoute(paths.scenarios, "scenarios", loadScenarios),
      pageRoute(paths.teams, "teams", loadTeams),
      pageRoute(`${paths.teams}/:teamCode`, "teams", loadTeams),
      pageRoute(paths.pipeline, "pipeline", loadPipeline),
      pageRoute(paths.talent, "talent", loadTalent),
      pageRoute(paths.explore, "explore", loadExplore),
      pageRoute(paths.assistant, "assistant", loadAssistant),
      pageRoute(paths.trust, "trust", loadTrust),
      { path: "*", element: createElement(Navigate, { to: paths.overview, replace: true }) },
    ],
  },
])

function readHistoryIndex(fallback: number): number {
  if (typeof window === "undefined") return fallback
  const state = window.history.state as { idx?: unknown } | null
  return typeof state?.idx === "number" ? state.idx : fallback
}

let committedPath = normalizeNavPath(router.state.location.pathname)
let committedHistoryIdx = readHistoryIndex(0)

router.subscribe((state, opts) => {
  const nextPath = normalizeNavPath(state.location.pathname)
  if (nextPath === committedPath) {
    if (opts.viewTransitionOpts) {
      setDocumentNav(null)
    }
    return
  }
  const nextIdx = readHistoryIndex(committedHistoryIdx)
  const isBack = state.historyAction === "POP" && nextIdx < committedHistoryIdx
  const direction = opts.viewTransitionOpts ? resolveNavDirection(committedPath, nextPath, isBack) : null
  committedPath = nextPath
  committedHistoryIdx = nextIdx
  setDocumentNav(direction)
})
