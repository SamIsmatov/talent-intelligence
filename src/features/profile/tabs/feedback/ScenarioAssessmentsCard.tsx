import { TonePill } from "@/components/badges/TonePill"
import { SectionCard } from "@/components/cards/SectionCard"
import { DataTable } from "@/components/data-display/DataTable"
import type { DataColumn } from "@/components/data-display/dataColumn"
import { Disclosure } from "@/components/data-display/Disclosure"
import { EmptyState } from "@/components/data-display/EmptyState"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { Text } from "@/components/text/Text"
import { runTitle } from "@/domain/runs"
import { formatDay } from "@/lib/format"
import type { Criterion, Student } from "@/types"
import { studentAssessments, studentCriteria } from "./scenarioAssessments"

export interface ScenarioAssessmentsCardProps {
  student: Student
}

const CRITERION_RANK: Record<string, number> = {
  Exemplary: 4,
  Proficient: 3,
  Developing: 2,
  Beginning: 1,
}

export function ScenarioAssessmentsCard({ student }: ScenarioAssessmentsCardProps) {
  const assessments = studentAssessments(student)
  const criteria = studentCriteria(student)

  const columns: DataColumn<Criterion>[] = [
    {
      key: "criterion",
      header: "Criterion",
      sortValue: (criterion) => criterion.name,
      cell: (criterion) => criterion.name,
    },
    {
      key: "level",
      header: "Level",
      sortFirst: "desc",
      sortValue: (criterion) => CRITERION_RANK[criterion.level] ?? null,
      cell: (criterion) => (
        <span>
          {criterion.level}
          {criterion.cappedByGate && (
            <>
              {" "}
              <Text as="span" tone="danger">
                capped by {criterion.cappedByGate}
              </Text>
            </>
          )}
        </span>
      ),
    },
    { key: "justification", header: "Justification", cell: (criterion) => criterion.justification ?? "" },
  ]

  return (
    <SectionCard
      title="Scenario assessments"
      info="Facilitator assessments are of the team run, shared by its members"
    >
      <div className="flex flex-col gap-3">
        {assessments.length > 0 ? (
          <div className="flex flex-col gap-2">
            {assessments.map((assessment) => (
              <div key={assessment.runCode} className="flex flex-col gap-1">
                <TonePill tone="neutral">
                  {runTitle(assessment.runCode)} · {formatDay(assessment.assessedOn)}
                </TonePill>
                {assessment.summary ? (
                  <Text>{assessment.summary}</Text>
                ) : (
                  <NotAvailable>No summary comment written.</NotAvailable>
                )}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState>No assessment yet.</EmptyState>
        )}
        {criteria.length > 0 && (
          <Disclosure key={student.id} title={`Rubric criteria (${criteria.length})`} defaultOpen>
            <DataTable
              columns={columns}
              rows={criteria}
              rowKey={(criterion) => `${criterion.runCode}:${criterion.id}`}
            />
          </Disclosure>
        )}
      </div>
    </SectionCard>
  )
}
