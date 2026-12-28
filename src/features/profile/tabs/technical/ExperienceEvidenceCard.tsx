import { SectionCard } from "@/components/cards/SectionCard"
import { DataTable } from "@/components/data-display/DataTable"
import type { DataColumn } from "@/components/data-display/dataColumn"
import { EmptyState } from "@/components/data-display/EmptyState"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { Text } from "@/components/text/Text"
import { areaCounts, EXPERIENCE_MIN_TICKETS, TRACKS, trackWork } from "@/domain/experience"
import { formatNumber } from "@/lib/format"
import type { Student, Track } from "@/types"
import { EXPERIENCE_NOTE } from "./technicalData"

export interface ExperienceEvidenceCardProps {
  student: Student
}

export function ExperienceEvidenceCard({ student }: ExperienceEvidenceCardProps) {
  const hasTickets = TRACKS.some((track) => trackWork(student, track).tickets > 0)

  const columns: DataColumn<Track>[] = [
    { key: "track", header: "Track", sortValue: (track) => track, cell: (track) => track },
    {
      key: "tickets",
      header: "Done tickets",
      align: "right",
      sortValue: (track) => trackWork(student, track).tickets,
      cell: (track) => {
        const count = trackWork(student, track).tickets
        return count > 0 ? formatNumber(count) : <NotAvailable>–</NotAvailable>
      },
    },
    {
      key: "points",
      header: "Points",
      align: "right",
      sortValue: (track) => trackWork(student, track).points,
      cell: (track) => {
        const points = trackWork(student, track).points
        return points > 0 ? formatNumber(points) : <NotAvailable>–</NotAvailable>
      },
    },
    {
      key: "areas",
      header: "Areas",
      sortValue: (track) => areaCounts(trackWork(student, track)) || null,
      cell: (track) => {
        const summary = areaCounts(trackWork(student, track))
        return summary ? (
          <Text variant="muted" as="span">
            {summary}
          </Text>
        ) : (
          <NotAvailable>–</NotAvailable>
        )
      },
    },
  ]

  return (
    <SectionCard
      title="Experience evidence"
      info={`Done board work by track. A track counts as experience from ${EXPERIENCE_MIN_TICKETS} tickets. ${EXPERIENCE_NOTE}`}
    >
      <div className="flex flex-col gap-3">
        {hasTickets ? (
          <DataTable columns={columns} rows={TRACKS} rowKey={(track) => track} />
        ) : (
          <EmptyState>No done tickets credited yet.</EmptyState>
        )}
      </div>
    </SectionCard>
  )
}
