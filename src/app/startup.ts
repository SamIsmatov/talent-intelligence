import { loadSnapshot } from "@/data"

const FONT_WAIT_MS = 400

// Charts measure their labels, so give the font a moment to load, but never block a page on it.
const fontReady = Promise.race([
  document.fonts.load('11px "Onest Variable"').catch(() => []),
  new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS)),
])

/** Every page waits for this before its code is imported. The first call starts the download. */
export function dataReady(): Promise<unknown> {
  return Promise.all([loadSnapshot(), fontReady])
}
