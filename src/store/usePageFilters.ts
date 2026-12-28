import { useCallback, useMemo } from "react"
import { PAGE_FILTERS } from "@/config/pageFilters"
import { DEFAULT_FILTERS, isFilterSet } from "@/domain/filters"
import type { Filters, PageKey } from "@/types"
import { useFilterStore } from "./useFilterStore"

export function usePageFilters(page: PageKey): {
  filters: Filters
  isFiltered: boolean
  setFilter: <K extends keyof Filters>(key: K, value: Filters[K]) => void
  reset: () => void
} {
  const pagePatch = useFilterStore((state) => state.filtersByPage[page])
  const setPageFilter = useFilterStore((state) => state.setPageFilter)
  const resetPageFilters = useFilterStore((state) => state.resetPageFilters)

  const filters = useMemo(() => ({ ...DEFAULT_FILTERS, ...pagePatch }), [pagePatch])
  const isFiltered = PAGE_FILTERS[page].all.some((key) => isFilterSet(key, filters))

  const setFilter = useCallback(
    <K extends keyof Filters>(key: K, value: Filters[K]) => {
      setPageFilter(page, key, value)
    },
    [page, setPageFilter],
  )

  const reset = useCallback(() => {
    resetPageFilters(page)
  }, [page, resetPageFilters])

  return { filters, isFiltered, setFilter, reset }
}
