import { create } from "zustand"
import type { TableSort } from "./tableSort"

export interface ViewValues {
  scenarioKey: string | null
  shortlist: string
  trustTab: string
  profileTab: string
  talentSort: TableSort
  compareIds: string[] | null
}

interface ViewState extends ViewValues {
  set: (patch: Partial<ViewValues>) => void
}

export const useViewStore = create<ViewState>((set) => ({
  scenarioKey: null,
  shortlist: "Highest-performing",
  trustTab: "gaps",
  profileTab: "overview",
  talentSort: null,
  compareIds: null,
  set: (patch) => set((state) => ({ ...state, ...patch })),
}))
