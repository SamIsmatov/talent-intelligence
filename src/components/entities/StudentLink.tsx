import { paths } from "@/config/paths"
import type { Student } from "@/types"
import { TextLink } from "./TextLink"

export interface StudentLinkProps {
  student: Pick<Student, "id" | "name">
}

export function StudentLink({ student }: StudentLinkProps) {
  return <TextLink to={paths.student(student.id)}>{student.name}</TextLink>
}
