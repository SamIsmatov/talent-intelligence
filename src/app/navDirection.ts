import { paths } from "@/config/paths"
import { SECTION_GROUPS } from "@/config/sections"

export type NavDirection = "up" | "down" | "open" | "close"

const MENU_PATHS = SECTION_GROUPS.flatMap((group) => group.sections).map((section) => section.path)
const MENU_INDEX = new Map<string, number>(MENU_PATHS.map((path, index) => [path, index]))

export function normalizeNavPath(path: string): string {
  if (!path) return "/"
  const stripped = path.replace(/\/+$/, "")
  return stripped || "/"
}

export function isDetailPath(path: string): boolean {
  const normalized = normalizeNavPath(path)
  return normalized.startsWith(`${paths.students}/`) || normalized.startsWith(`${paths.teams}/`)
}

export function parentSectionPath(path: string): string | null {
  const normalized = normalizeNavPath(path)
  if (normalized.startsWith(`${paths.students}/`)) return paths.students
  if (normalized.startsWith(`${paths.teams}/`)) return paths.teams
  return null
}

function menuIndexOf(path: string): number {
  const normalized = normalizeNavPath(path)
  const direct = MENU_INDEX.get(normalized)
  if (direct !== undefined) return direct
  const parent = parentSectionPath(normalized)
  return parent ? (MENU_INDEX.get(parent) ?? -1) : -1
}

export function resolveNavDirection(fromPath: string, toPath: string, isBack = false): NavDirection | null {
  const from = normalizeNavPath(fromPath)
  const to = normalizeNavPath(toPath)
  if (from === to) return null

  const fromDetail = isDetailPath(from)
  const toDetail = isDetailPath(to)

  if (!fromDetail && toDetail) return "open"

  if (fromDetail && !toDetail) {
    if (isBack || to === parentSectionPath(from)) return "close"
    const fromIdx = menuIndexOf(from)
    const toIdx = menuIndexOf(to)
    if (fromIdx >= 0 && toIdx >= 0 && fromIdx !== toIdx) {
      return toIdx > fromIdx ? "down" : "up"
    }
    return "close"
  }

  if (fromDetail && toDetail) {
    if (isBack) return "close"
    if (parentSectionPath(from) !== parentSectionPath(to)) return "open"
    return null
  }

  const fromIdx = menuIndexOf(from)
  const toIdx = menuIndexOf(to)
  if (fromIdx >= 0 && toIdx >= 0 && fromIdx !== toIdx) {
    return toIdx > fromIdx ? "down" : "up"
  }
  return null
}

let navigationCount = 0

/** Grows with every navigation, so an interrupted transition can tell that a newer one took over. */
export function getNavigationCount(): number {
  return navigationCount
}

export function setDocumentNav(direction: NavDirection | null): void {
  if (typeof document === "undefined") return
  const root = document.documentElement
  delete root.dataset.themeTransition
  navigationCount += 1
  if (direction) {
    root.dataset.nav = direction
  } else {
    delete root.dataset.nav
  }
}
