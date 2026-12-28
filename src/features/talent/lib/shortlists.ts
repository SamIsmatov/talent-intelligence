import { snapshot } from "@/data"
import { EXPERIENCE_MIN_TICKETS, trackWork } from "@/domain/experience"
import { pmRuns } from "@/domain/pm"
import { runTitle } from "@/domain/runs"
import { nextStep, SKILL_GROUPS } from "@/domain/scoring"
import { hasEvidence, sortStudents } from "@/domain/students"
import type { Student } from "@/types"

export type ShortlistName =
  | "Highest-performing"
  | "Strong technical"
  | "Strong communication and collaboration"
  | "Balanced capabilities"
  | "Project management experience"
  | "Retake suggested"
  | "Lab completed"
  | "Analytics experience"
  | "Close to proficient"
  | "Requiring further development"
  | "Insufficient evidence"

export interface Shortlist {
  name: ShortlistName
  description: string
  students: Student[]
}

export function buildShortlists(students: Student[], evidenceStudents: Student[]): Shortlist[] {
  const passMark = snapshot.passMark
  const insufficient = students.filter((student) => !hasEvidence(student))

  return [
    {
      name: "Highest-performing",
      description: "Top overall score with evidence",
      students: [...evidenceStudents]
        .sort((first, second) => (second.overall ?? -1) - (first.overall ?? -1))
        .slice(0, 5),
    },
    {
      name: "Strong technical",
      description: "Technical 70 or more",
      students: evidenceStudents
        .filter((student) => (student.groups.Technical ?? 0) >= 70)
        .sort((first, second) => (second.groups.Technical ?? 0) - (first.groups.Technical ?? 0)),
    },
    {
      name: "Strong communication and collaboration",
      description: "Comm & Collab 70 or more",
      students: evidenceStudents
        .filter((student) => (student.groups["Comm & Collab"] ?? 0) >= 70)
        .sort(
          (first, second) => (second.groups["Comm & Collab"] ?? 0) - (first.groups["Comm & Collab"] ?? 0),
        ),
    },
    {
      name: "Balanced capabilities",
      description: "All four groups assessed, each 60 or more",
      students: evidenceStudents.filter((student) =>
        SKILL_GROUPS.every((group) => (student.groups[group] ?? -1) >= 60),
      ),
    },
    {
      name: "Project management experience",
      description: "Was project manager in a scenario",
      students: sortStudents(students.filter((student) => pmRuns(student).length > 0)),
    },
    {
      name: "Retake suggested",
      description: `Last scenario scored under ${passMark}`,
      students: sortStudents(students.filter((student) => nextStep(student).label.startsWith("Retake"))),
    },
    {
      name: "Lab completed",
      description: "Easy, Medium and Hard passed",
      students: sortStudents(students.filter((student) => student.labCompleted)),
    },
    {
      name: "Analytics experience",
      description: "Worked on reports or semantic models",
      students: students.filter(
        (student) => trackWork(student, "Analytics & BI").tickets >= EXPERIENCE_MIN_TICKETS,
      ),
    },
    {
      name: "Close to proficient",
      description: "Near Proficient class",
      students: evidenceStudents.filter((student) => student.readiness === "Near Proficient"),
    },
    {
      name: "Requiring further development",
      description: "Score under 65 or Technical under 60",
      students: evidenceStudents.filter(
        (student) => (student.overall ?? 100) < 65 || (student.groups.Technical ?? 100) < 60,
      ),
    },
    {
      name: "Insufficient evidence",
      description: "Not ranked and not treated as low performers",
      students: insufficient,
    },
  ]
}

export function shortlistStudentDetail(student: Student, listName: ShortlistName): string {
  if (listName === "Insufficient evidence" && student.current.runCode) {
    return `${student.readinessReason} · now in ${runTitle(student.current.runCode)}`
  }
  return student.readinessReason
}
