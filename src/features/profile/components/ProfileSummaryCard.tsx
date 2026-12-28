import { ReadinessBadge } from "@/components/badges/ReadinessBadge"
import { TonePill } from "@/components/badges/TonePill"
import { SectionCard } from "@/components/cards/SectionCard"
import { FactGrid } from "@/components/data-display/FactGrid"
import { InfoTip } from "@/components/data-display/InfoTip"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { TargetRow } from "@/components/data-display/TargetRow"
import { SharedElement } from "@/components/motion/SharedElement"
import { Heading } from "@/components/text/Heading"
import { Text } from "@/components/text/Text"
import { LevelStepper } from "@/components/visuals/LevelStepper"
import { snapshot } from "@/data"
import { getReadinessTargets, getSummaryDetails } from "@/features/profile/lib/profileMetrics"
import { formatNumber, formatPercent } from "@/lib/format"
import type { Student } from "@/types"

export interface ProfileSummaryCardProps {
  student: Student
}

export function ProfileSummaryCard({ student }: ProfileSummaryCardProps) {
  const { completedCount, passedRequiredCount, totalRequiredCount, overallDetail, step, steps } =
    getSummaryDetails(student)
  const readinessTargets = getReadinessTargets(student)

  return (
    <SectionCard scroll fill resetKey={student.id}>
      <div className="flex flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <ReadinessBadge readiness={student.readiness} />
          {student.labCompleted ? (
            <TonePill tone="success" dot title="Easy, Medium and Hard passed">
              Lab completed
            </TonePill>
          ) : (
            <TonePill
              tone="neutral"
              title={`Lab completion needs Easy, Medium and Hard passed: score ${snapshot.passMark}+ after the facilitator's assessment`}
            >
              {`Lab ${passedRequiredCount} of ${totalRequiredCount}`}
            </TonePill>
          )}
        </div>

        <FactGrid
          columns={2}
          facts={[
            {
              label: "overall score",
              title: overallDetail ?? undefined,
              value: (
                <SharedElement name="student-score" active className="inline-flex">
                  {student.overall == null ? (
                    <NotAvailable>Not assessed</NotAvailable>
                  ) : (
                    formatNumber(student.overall, 1)
                  )}
                </SharedElement>
              ),
            },
            {
              label: "scenarios done",
              title: `${formatPercent(student.coverage)} evidence`,
              value: completedCount,
            },
          ]}
        />

        <div className="flex flex-col gap-2">
          <Heading level="sub">Ready for a client?</Heading>
          {readinessTargets.map((rule) => (
            <TargetRow
              key={rule.key}
              label={rule.label}
              value={rule.value}
              target={rule.target}
              max={rule.max}
              display={rule.display}
              met={rule.met}
            />
          ))}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <Text variant="strong" as="span">
              Next
            </Text>
            <InfoTip label="Why this readiness">{student.readinessReason}</InfoTip>
            <TonePill tone={step.tone} dot>
              {step.label}
            </TonePill>
          </div>
          {student.blockers.length > 0 && (
            <Text variant="muted" tone="danger">
              {`Blockers: ${student.blockers.join("; ")}.`}
            </Text>
          )}
        </div>

        <div className="flex flex-1 flex-col">
          <LevelStepper steps={steps} direction="vertical" />
        </div>
      </div>
    </SectionCard>
  )
}
