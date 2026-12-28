import { createContext } from "react"

export const NavigationPreloadContext = createContext<(path: string) => void>(() => {})
