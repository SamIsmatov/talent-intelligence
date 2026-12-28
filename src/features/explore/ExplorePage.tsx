import { SectionCard } from "@/components/cards/SectionCard"
import { EmptyState } from "@/components/data-display/EmptyState"
import { PageLayout } from "@/components/layout/PageLayout"
import { PivotGrid } from "@/components/visuals/PivotGrid"
import { findPivotCell, GRAND_TOTAL_KEY } from "@/components/visuals/pivotGridModel"
import { snapshot } from "@/data"
import { filterView } from "@/domain/filters"
import { buildPivot, pivotToCsv } from "@/domain/pivot"
import { useExploreStore } from "@/store/useExploreStore"
import { usePageFilters } from "@/store/usePageFilters"
import { CellStudentsCard } from "./components/CellStudentsCard"
import { CopyCsvButton } from "./components/CopyCsvButton"
import { FieldBoardCard } from "./components/FieldBoardCard"
import { EXPLORE_NOTES } from "./lib/exploreViews"

export function ExplorePage() {
  const { filters } = usePageFilters("explore")
  const { rows, column, measure, sort, collapsedKeys, selectedKey, setSort, toggleRow, selectCell } =
    useExploreStore()

  const view = filterView(filters)
  const table = buildPivot(view, rows, column, measure)
  const rowLabel = rows.join(" and ")
  const hasTable = table.rows.length > 0

  return (
    <PageLayout
      page="explore"
      filterSummary={`${view.students.length} of ${snapshot.students.length} students`}
      notes={EXPLORE_NOTES}
      className="fit:grid-cols-[minmax(0,1fr)_320px] fit:grid-rows-[max-content_minmax(22rem,1fr)]"
    >
      <div className="fit:col-span-2">
        <FieldBoardCard />
      </div>
      <SectionCard
        title={rows.length > 0 ? `${measure} by ${rowLabel}${column ? ` and ${column}` : ""}` : "Your table"}
        action={hasTable ? <CopyCsvButton csv={pivotToCsv(table, measure)} /> : undefined}
        fill
      >
        {hasTable ? (
          <PivotGrid
            table={table}
            rowLabel={rowLabel}
            measure={measure}
            sort={sort}
            onSortChange={setSort}
            selectedKey={selectedKey}
            onSelect={(item) => selectCell(item.key === selectedKey ? null : item.key)}
            collapsedKeys={collapsedKeys}
            onToggleRow={toggleRow}
          />
        ) : (
          <EmptyState>
            {rows.length === 0 ? "Choose at least one field for the rows." : "No records match the filters."}
          </EmptyState>
        )}
      </SectionCard>
      <CellStudentsCard
        item={findPivotCell(table, measure, selectedKey ?? GRAND_TOTAL_KEY)}
        measure={measure}
      />
    </PageLayout>
  )
}
