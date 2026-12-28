import { cn } from "@/lib/utils"
import { AvatarFigure } from "./AvatarFigure"
import { isFemaleSurname } from "./avatarGender"

export interface StudentAvatarProps {
  name: string
  size?: "xs" | "sm" | "lg"
  /** halo around the picture: blue when the student is in a running scenario, grey when not */
  active?: boolean
}

const SIZE_CLASSES: Record<NonNullable<StudentAvatarProps["size"]>, string> = {
  xs: "size-6",
  sm: "size-10",
  lg: "size-14",
}

export function StudentAvatar({ name, size = "sm", active }: StudentAvatarProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-end overflow-hidden rounded-full bg-avatar-surface",
        SIZE_CLASSES[size],
        active != null && (active ? "ring-4 ring-info/25" : "ring-4 ring-neutral/20"),
      )}
    >
      <AvatarFigure female={isFemaleSurname(name)} />
    </div>
  )
}
