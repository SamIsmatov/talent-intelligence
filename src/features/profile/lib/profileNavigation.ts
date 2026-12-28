import { snapshot } from "@/data"
import { filterView } from "@/domain/filters"
import { sortStudents } from "@/domain/students"
import type { Filters, Student } from "@/types"

export interface ProfileNavigation {
  previous: Student | null
  next: Student | null
  positionText: string
}

function getProfileOrder(directoryFilters: Filters): { order: Student[]; filtered: boolean } {
  const filteredDirectory = sortStudents(filterView(directoryFilters).students)
  const order = filteredDirectory.length > 0 ? filteredDirectory : sortStudents(snapshot.students)
  return {
    order,
    filtered: filteredDirectory.length > 0 && filteredDirectory.length < snapshot.students.length,
  }
}

export function getProfileNavigation(student: Student, directoryFilters: Filters): ProfileNavigation {
  const filteredDirectory = sortStudents(filterView(directoryFilters).students)
  const inFilteredDirectory = filteredDirectory.some((candidate) => candidate.id === student.id)
  const order = inFilteredDirectory ? filteredDirectory : sortStudents(snapshot.students)
  const currentIndex = order.findIndex((candidate) => candidate.id === student.id)
  const previous = currentIndex > 0 ? order[currentIndex - 1] : null
  const next = currentIndex >= 0 && currentIndex < order.length - 1 ? order[currentIndex + 1] : null
  const isDirectoryFiltered = inFilteredDirectory && filteredDirectory.length < snapshot.students.length

  return {
    previous,
    next,
    positionText: `${currentIndex + 1} / ${order.length}${isDirectoryFiltered ? " filtered" : ""}`,
  }
}

export function getNavigationDirection(fromId: string, toId: string, directoryFilters: Filters): 1 | -1 | 0 {
  if (fromId === toId) return 0
  const { order } = getProfileOrder(directoryFilters)
  const fromIndex = order.findIndex((candidate) => candidate.id === fromId)
  const toIndex = order.findIndex((candidate) => candidate.id === toId)
  if (fromIndex !== -1 && toIndex !== -1) {
    return toIndex > fromIndex ? 1 : -1
  }
  const all = sortStudents(snapshot.students)
  const allFrom = all.findIndex((candidate) => candidate.id === fromId)
  const allTo = all.findIndex((candidate) => candidate.id === toId)
  if (allFrom !== -1 && allTo !== -1) {
    return allTo > allFrom ? 1 : -1
  }
  return 0
}

export function studentsByName(): Student[] {
  return [...snapshot.students].sort((first, second) => first.name.localeCompare(second.name))
}
