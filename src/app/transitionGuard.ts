import { getNavigationCount, setDocumentNav } from "./navDirection"

/**
 * React Router starts the page transitions but gives no access to them. When a second navigation interrupts
 * the first, the browser rejects the first one's promises; that is expected and must not show up as an error.
 * The direction on <html> is removed as soon as the last transition ends.
 */
export function guardViewTransitions(): void {
  if (typeof document.startViewTransition !== "function") return
  const start = document.startViewTransition.bind(document)

  document.startViewTransition = (options) => {
    const transition = start(options)
    const navigation = getNavigationCount()
    const settle = () => {
      if (getNavigationCount() === navigation) setDocumentNav(null)
    }
    transition.ready.catch(() => undefined)
    transition.updateCallbackDone.catch(() => undefined)
    transition.finished.then(settle, settle)
    return transition
  }
}
