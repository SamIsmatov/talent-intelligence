import { flushSync } from "react-dom"
import { create } from "zustand"

export type ThemeMode = "light" | "dark"

export interface ThemeOrigin {
  x: number
  y: number
}

interface PreferencesState {
  theme: ThemeMode
  sidebarOpen: boolean
  toggleTheme: (origin?: ThemeOrigin) => void
  setSidebarOpen: (open: boolean) => void
}

const THEME_STORAGE_KEY = "fl.theme"
const SIDEBAR_STORAGE_KEY = "fl.side"
const THEME_DURATION_MS = 420
const THEME_EASING = "cubic-bezier(0.16, 1, 0.3, 1)"

let activeThemeTransition: ViewTransition | null = null

function readStorage(key: string): string | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeStorage(key: string, value: string): void {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(key, value)
    }
  } catch {
    /* private mode: keep preference for this visit only */
  }
}

function readSavedTheme(): ThemeMode | null {
  const saved = readStorage(THEME_STORAGE_KEY)
  return saved === "light" || saved === "dark" ? saved : null
}

function getSystemTheme(): ThemeMode {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light"
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

function applyThemeClass(theme: ThemeMode): void {
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("dark", theme === "dark")
  }
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

const initialTheme = readSavedTheme() ?? getSystemTheme()
const initialSidebarOpen = readStorage(SIDEBAR_STORAGE_KEY) !== "collapsed"

applyThemeClass(initialTheme)

export const usePreferencesStore = create<PreferencesState>((set, get) => ({
  theme: initialTheme,
  sidebarOpen: initialSidebarOpen,
  toggleTheme: (origin) => {
    const next: ThemeMode = get().theme === "dark" ? "light" : "dark"
    const commit = () => {
      writeStorage(THEME_STORAGE_KEY, next)
      applyThemeClass(next)
      set({ theme: next })
    }

    if (
      typeof document === "undefined" ||
      typeof document.startViewTransition !== "function" ||
      prefersReducedMotion()
    ) {
      commit()
      return
    }

    const root = document.documentElement
    const x = origin?.x ?? window.innerWidth / 2
    const y = origin?.y ?? window.innerHeight / 2
    const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))

    delete root.dataset.nav
    root.dataset.themeTransition = "true"

    const transition = document.startViewTransition(() => {
      flushSync(commit)
    })
    activeThemeTransition = transition

    transition.ready
      .then(() => {
        root.animate(
          {
            clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`],
          },
          {
            duration: THEME_DURATION_MS,
            easing: THEME_EASING,
            pseudoElement: "::view-transition-new(root)",
          },
        )
      })
      .catch(() => {})

    transition.finished
      .catch(() => {})
      .finally(() => {
        if (activeThemeTransition === transition) {
          activeThemeTransition = null
          delete root.dataset.themeTransition
        }
      })
  },
  setSidebarOpen: (open) => {
    writeStorage(SIDEBAR_STORAGE_KEY, open ? "expanded" : "collapsed")
    set({ sidebarOpen: open })
  },
}))

if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (event) => {
    if (readSavedTheme() !== null) return
    const next: ThemeMode = event.matches ? "dark" : "light"
    applyThemeClass(next)
    usePreferencesStore.setState({ theme: next })
  })
}
