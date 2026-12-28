import { create } from "zustand"
import type { Filters, PageKey } from "@/types"

interface FilterStoreState {
  filtersByPage: Partial<Record<PageKey, Partial<Filters>>>
  setPageFilter: <K extends keyof Filters>(page: PageKey, key: K, value: Filters[K]) => void
  resetPageFilters: (page: PageKey) => void
}

export const useFilterStore = create<FilterStoreState>((set) => ({
  filtersByPage: {},
  setPageFilter: (page, key, value) =>
    set((state) => ({
      filtersByPage: {
        ...state.filtersByPage,
        [page]: { ...state.filtersByPage[page], [key]: value },
      },
    })),
  resetPageFilters: (page) =>
    set((state) => {
      const next = { ...state.filtersByPage }
      delete next[page]
      return { filtersByPage: next }
    }),
}))
