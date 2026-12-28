import { LevelBadge } from "@/components/badges/LevelBadge"
import { SectionCard } from "@/components/cards/SectionCard"
import { ToneLegend } from "@/components/data-display/ToneLegend"
import { Text } from "@/components/text/Text"
import { Timeline, type TimelineRow } from "@/components/visuals/Timeline"
import { SNAPSHOT_TIME } from "@/domain/time"
import { type PipelineTimelineItem, TIMELINE_LEGEND } from "@/features/pipeline/lib/pipelineData"

export interface PipelineTimelineCardProps {
  items: PipelineTimelineItem[]
}

export function PipelineTimelineCard({ items }: PipelineTimelineCardProps) {
  const rows: TimelineRow[] = items.map((item) => ({
    key: item.run.code,
    label: (
      <>
        {item.run.project} <LevelBadge level={item.run.level} />{" "}
        <Text variant="muted" as="span">
          {item.run.teamCode}
        </Text>
      </>
    ),
    start: item.start,
    end: item.end,
    progress: item.progress,
    tone: item.tone,
    title: item.title,
  }))

  return (
    <SectionCard title="Timeline" info="Live scenario runs; DEMO rows have no dates" scroll>
      <div className="flex flex-col gap-3">
        <Timeline rows={rows} now={SNAPSHOT_TIME} />
        {rows.length > 0 && <ToneLegend items={TIMELINE_LEGEND} />}
      </div>
    </SectionCard>
  )
}
