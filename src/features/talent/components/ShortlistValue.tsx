import { ReadinessBadge } from "@/components/badges/ReadinessBadge"
import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { Text } from "@/components/text/Text"
import { areaNames, trackWork } from "@/domain/experience"
import { pmAverage, pmRuns } from "@/domain/pm"
import { nextStep } from "@/domain/scoring"
import type { ShortlistName } from "@/features/talent/lib/shortlists"
import { plural } from "@/lib/format"
import type { Student } from "@/types"

export interface ShortlistValueProps {
  listName: ShortlistName
  student: Student
}

export function ShortlistValue({ listName, student }: ShortlistValueProps) {
  switch (listName) {
    case "Highest-performing":
      return <ScoreBadge value={student.overall} digits={1} />
    case "Strong technical":
      return <ScoreBadge value={student.groups.Technical} />
    case "Strong communication and collaboration":
      return <ScoreBadge value={student.groups["Comm & Collab"]} />
    case "Balanced capabilities":
    case "Close to proficient":
    case "Requiring further development":
      return <ScoreBadge value={student.overall} />
    case "Project management experience": {
      const averageScore = pmAverage(student)
      if (averageScore == null) {
        return (
          <Text as="span" variant="muted">
            {plural(pmRuns(student).length, "scenario")}
          </Text>
        )
      }
      return <ScoreBadge value={averageScore} title="PM score: mean of P1-P4" />
    }
    case "Retake suggested":
      return (
        <Text as="span" variant="muted">
          {nextStep(student).label.replace("Retake ", "")}
        </Text>
      )
    case "Lab completed":
    case "Insufficient evidence":
      return <ReadinessBadge readiness={student.readiness} />
    case "Analytics experience":
      return (
        <Text as="span" variant="muted">
          {areaNames(trackWork(student, "Analytics & BI"))}
        </Text>
      )
  }
}
