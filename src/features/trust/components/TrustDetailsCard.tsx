import { useState } from "react"
import { SectionCard } from "@/components/cards/SectionCard"
import { TabView, type TabItem } from "@/components/data-display/TabView"
import { TextLink } from "@/components/entities/TextLink"
import { SwapView } from "@/components/motion/SwapView"
import { paths } from "@/config/paths"
import { useViewStore } from "@/store/useViewStore"
import type { DataSource } from "@/types"
import {
  resolveTrustTab,
  TRUST_TAB_INFO,
  TRUST_TAB_TITLES,
  TRUST_TABS_ORDER,
  type RunCheckRow,
  type StudentGapRow,
  type TrustTab,
} from "../lib/trust"
import { DataSourcesTable } from "./DataSourcesTable"
import { ScenarioChecksTable } from "./ScenarioChecksTable"
import { StudentGapsTable } from "./StudentGapsTable"

export interface TrustDetailsCardProps {
  gaps: StudentGapRow[]
  runs: RunCheckRow[]
  sources: DataSource[]
  badSourceCount: number
}

export function TrustDetailsCard({ gaps, runs, sources, badSourceCount }: TrustDetailsCardProps) {
  const trustTab = useViewStore((state) => state.trustTab)
  const setView = useViewStore((state) => state.set)
  const [direction, setDirection] = useState<1 | -1 | 0>(0)
  const activeTab = resolveTrustTab(trustTab)

  const tabs: TabItem<TrustTab>[] = [
    { value: "gaps", label: `Student gaps · ${gaps.length}` },
    { value: "runs", label: `Scenario checks · ${runs.length}` },
    {
      value: "sources",
      label: `Data sources${badSourceCount > 0 ? ` · ${badSourceCount} not OK` : ""}`,
    },
  ]

  function handleTabChange(nextTab: TrustTab) {
    const prevIndex = TRUST_TABS_ORDER.indexOf(activeTab)
    const nextIndex = TRUST_TABS_ORDER.indexOf(nextTab)
    setDirection(nextIndex >= prevIndex ? 1 : -1)
    setView({ trustTab: nextTab })
  }

  return (
    <SectionCard
      title={TRUST_TAB_TITLES[activeTab]}
      info={TRUST_TAB_INFO[activeTab]}
      action={<TextLink to={paths.issues}>Issues</TextLink>}
    >
      <TabView
        label="Data trust sections"
        tabs={tabs}
        value={activeTab}
        onChange={handleTabChange}
        resetKey={activeTab}
      >
        <SwapView viewKey={activeTab} direction={direction}>
          {activeTab === "gaps" && <StudentGapsTable rows={gaps} />}
          {activeTab === "runs" && <ScenarioChecksTable rows={runs} />}
          {activeTab === "sources" && <DataSourcesTable rows={sources} />}
        </SwapView>
      </TabView>
    </SectionCard>
  )
}
