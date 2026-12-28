import { type CSSProperties, type ReactNode, useEffect, useState } from "react"
import { useReducedMotion } from "motion/react"
import { EmptyState } from "@/components/data-display/EmptyState"
import { MotionList } from "@/components/motion/MotionList"
import { SkillMatrixBlock } from "./SkillMatrixBlock"

export interface SkillMatrixColumn {
  key: string
  label: string
  title?: string
}

export interface SkillMatrixRow {
  key: string
  label: ReactNode
  values: (number | null)[]
}

export interface SkillMatrixGroup {
  title: ReactNode
  rows: SkillMatrixRow[]
}

export interface SkillMatrixProps {
  columns: SkillMatrixColumn[]
  groups: SkillMatrixGroup[]
}

function getGroupKey(group: SkillMatrixGroup, index: number): string {
  if (typeof group.title === "string") return group.title
  if (group.rows.length > 0) return group.rows.map((row) => row.key).join("|")
  return String(index)
}

/**
 * Grouped skill matrix: each group renders its own block with square cells; blocks wrap
 * to fill wide screens while extra width expands the name column and narrow screens scroll
 * horizontally with a sticky name column.
 */
export function SkillMatrix({ columns, groups }: SkillMatrixProps) {
  const reduced = Boolean(useReducedMotion())
  const visibleGroups = groups.filter((group) => group.rows.length > 0)
  const hasVisible = columns.length > 0 && visibleGroups.length > 0
  const [animateWave, setAnimateWave] = useState(() => !reduced)

  useEffect(() => {
    if (!animateWave || !hasVisible) return
    const timer = window.setTimeout(() => setAnimateWave(false), 550)
    return () => window.clearTimeout(timer)
  }, [animateWave, hasVisible])

  if (!hasVisible) {
    return <EmptyState>No data available.</EmptyState>
  }

  const minBlockRem = Math.max(18, columns.length * 2.75 + 5.25)
  const entries = visibleGroups.map((group, index) => ({
    key: getGroupKey(group, index),
    group,
  }))

  return (
    <div style={{ "--matrix-min": `${minBlockRem}rem` } as CSSProperties}>
      <MotionList
        items={entries}
        itemKey={(entry) => entry.key}
        as="div"
        className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,var(--matrix-min,30rem)),1fr))] gap-6"
        render={(entry, groupIndex) => (
          <SkillMatrixBlock
            columns={columns}
            group={entry.group}
            groupIndex={groupIndex}
            animateWave={animateWave}
          />
        )}
      />
    </div>
  )
}
