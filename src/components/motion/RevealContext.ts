import { createContext } from "react"

export const RevealContext = createContext(false)

const revealedPages = new Set<string>()
const pageRevealCounts = new Map<string, number>()
const pendingTimers = new Map<string, ReturnType<typeof setTimeout>>()

export function isPageRevealed(pageKey: string): boolean {
  return revealedPages.has(pageKey)
}

export function claimRevealOrder(pageKey: string): number {
  const order = pageRevealCounts.get(pageKey) ?? 0
  pageRevealCounts.set(pageKey, order + 1)
  return order
}

export function schedulePageRevealed(pageKey: string): () => void {
  if (revealedPages.has(pageKey)) return () => {}
  const existing = pendingTimers.get(pageKey)
  if (existing !== undefined) clearTimeout(existing)

  const timer = setTimeout(() => {
    revealedPages.add(pageKey)
    pageRevealCounts.delete(pageKey)
    pendingTimers.delete(pageKey)
  }, 0)
  pendingTimers.set(pageKey, timer)

  return () => {
    const active = pendingTimers.get(pageKey)
    if (active === timer) {
      clearTimeout(timer)
      pendingTimers.delete(pageKey)
    }
  }
}
