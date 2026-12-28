import { Text } from "@/components/text/Text"
import { LEVEL_LABEL } from "@/domain/runs"
import type { Level } from "@/types"

export interface LevelBadgeProps {
  level: Level
}

export function LevelBadge({ level }: LevelBadgeProps) {
  return (
    <Text variant="muted" as="span">
      {LEVEL_LABEL[level]}
    </Text>
  )
}
