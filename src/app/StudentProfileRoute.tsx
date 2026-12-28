import { Navigate, useParams } from "react-router-dom"
import { paths } from "@/config/paths"
import { studentsById } from "@/data"
import { ProfilePage } from "@/features/profile/ProfilePage"

export function StudentProfileRoute() {
  const { studentId } = useParams()
  if (!studentId || !studentsById[studentId]) {
    return <Navigate to={paths.students} replace />
  }
  return <ProfilePage />
}
