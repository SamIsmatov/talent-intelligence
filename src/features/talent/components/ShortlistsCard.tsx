import { useState } from "react"
import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { SectionCard } from "@/components/cards/SectionCard"
import { EmptyState } from "@/components/data-display/EmptyState"
import { ItemRow } from "@/components/data-display/ItemRow"
import { OptionMenu } from "@/components/data-display/OptionMenu"
import { StudentLink } from "@/components/entities/StudentLink"
import { MotionList } from "@/components/motion/MotionList"
import { SwapView } from "@/components/motion/SwapView"
import { Heading } from "@/components/text/Heading"
import { shortlistStudentDetail, type Shortlist, type ShortlistName } from "@/features/talent/lib/shortlists"
import { useViewStore } from "@/store/useViewStore"
import type { Student } from "@/types"
import { ShortlistValue } from "./ShortlistValue"

export interface ShortlistsCardProps {
  shortlists: Shortlist[]
  closest: { student: Student; missing: string[] }[]
}

export function ShortlistsCard({ shortlists, closest }: ShortlistsCardProps) {
  const selectedName = useViewStore((state) => state.shortlist)
  const setView = useViewStore((state) => state.set)
  const [direction, setDirection] = useState<1 | -1 | 0>(0)
  const activeIndex = shortlists.findIndex((list) => list.name === selectedName)
  const resolvedIndex = activeIndex >= 0 ? activeIndex : 0
  const activeList = shortlists[resolvedIndex]

  function handleChange(nextName: ShortlistName) {
    const nextIndex = shortlists.findIndex((list) => list.name === nextName)
    setDirection(nextIndex > resolvedIndex ? 1 : nextIndex < resolvedIndex ? -1 : 0)
    setView({ shortlist: nextName })
  }

  return (
    <SectionCard
      title="Shortlist"
      info={activeList.description}
      scroll
      resetKey={activeList.name}
      action={
        <div className="min-w-0 max-w-52">
          <OptionMenu
            label="Shortlist"
            hideLabel
            options={shortlists.map((list) => ({
              value: list.name,
              label: list.name,
              count: list.students.length,
              hint: list.description,
            }))}
            value={activeList.name}
            onChange={handleChange}
          />
        </div>
      }
    >
      <SwapView viewKey={activeList.name} direction={direction}>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            {activeList.students.length === 0 ? (
              <EmptyState>Nobody yet</EmptyState>
            ) : (
              <MotionList
                items={activeList.students}
                itemKey={(student: Student) => student.id}
                className="flex flex-col gap-1"
                render={(student: Student) => (
                  <ItemRow
                    title={<StudentLink student={student} />}
                    detail={shortlistStudentDetail(student, activeList.name)}
                    trailing={<ShortlistValue listName={activeList.name} student={student} />}
                  />
                )}
              />
            )}
          </div>
          {resolvedIndex === 0 && (
            <div className="flex flex-col gap-2">
              <Heading level="sub">Closest to proficient</Heading>
              {closest.length === 0 ? (
                <EmptyState>No non-proficient students with evidence.</EmptyState>
              ) : (
                <MotionList
                  items={closest}
                  itemKey={(entry: { student: Student; missing: string[] }) => entry.student.id}
                  className="flex flex-col gap-1"
                  render={({ student, missing }: { student: Student; missing: string[] }) => (
                    <ItemRow
                      title={<StudentLink student={student} />}
                      detail={missing.join(" · ")}
                      trailing={<ScoreBadge value={student.overall} digits={1} />}
                    />
                  )}
                />
              )}
            </div>
          )}
        </div>
      </SwapView>
    </SectionCard>
  )
}
