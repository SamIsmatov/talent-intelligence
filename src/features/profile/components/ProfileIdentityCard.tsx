import { SectionCard } from "@/components/cards/SectionCard"
import { StatusDot } from "@/components/data-display/StatusDot"
import { StudentAvatar } from "@/components/entities/StudentAvatar"
import { TeamLink } from "@/components/entities/TeamLink"
import { SharedElement } from "@/components/motion/SharedElement"
import { Heading } from "@/components/text/Heading"
import { Text } from "@/components/text/Text"
import { getIdentityDetails } from "@/features/profile/lib/profileMetrics"
import type { Student } from "@/types"

export interface ProfileIdentityCardProps {
  student: Student
}

export function ProfileIdentityCard({ student }: ProfileIdentityCardProps) {
  const { active, statusText, expertise } = getIdentityDetails(student)

  return (
    <SectionCard>
      <div className="flex items-center gap-4">
        <SharedElement name="student-photo" active className="shrink-0">
          <StudentAvatar name={student.name} size="lg" active={active} />
        </SharedElement>
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <div className="flex items-center gap-1.5">
              <StatusDot tone={active ? "info" : "neutral"} label={statusText} />
              <SharedElement name="student-name" active className="w-fit">
                <Heading level="name">{student.name}</Heading>
              </SharedElement>
            </div>
            {student.github && (
              <Text variant="muted" as="span">
                <a
                  href={`https://github.com/${encodeURIComponent(student.github)}`}
                  target="_blank"
                  rel="noopener"
                  title="GitHub"
                >
                  {student.github}
                </a>
              </Text>
            )}
            {student.email && (
              <Text variant="muted" as="span">
                <a href={`mailto:${student.email}`}>{student.email}</a>
              </Text>
            )}
          </div>
          <Text variant="muted" as="div">
            <TeamLink code={student.currentTeam} />
            {expertise && ` · ${expertise}`}
          </Text>
        </div>
      </div>
    </SectionCard>
  )
}
