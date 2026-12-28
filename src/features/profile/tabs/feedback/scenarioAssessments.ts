import { snapshot } from "@/data"
import type { Assessment, Criterion, Student } from "@/types"

export function studentAssessments(student: Student): Assessment[] {
  return student.history
    .filter((entry) => entry.completed)
    .map((entry) => snapshot.assessments.find((assessment) => assessment.runCode === entry.runCode))
    .filter((assessment): assessment is Assessment => assessment != null)
}

export function studentCriteria(student: Student): Criterion[] {
  return student.history
    .filter((entry) => entry.completed)
    .flatMap((entry) => snapshot.criteria.filter((criterion) => criterion.runCode === entry.runCode))
}
