import { TonePill } from "@/components/badges/TonePill"
import { SectionCard } from "@/components/cards/SectionCard"
import { BulletList } from "@/components/data-display/BulletList"
import { Text } from "@/components/text/Text"
import { HOW_IT_WORKS_POINTS } from "../lib/assistant"

export function HowItWorksCard() {
  return (
    <SectionCard title="How it will work">
      <div className="flex flex-col gap-3">
        <BulletList items={HOW_IT_WORKS_POINTS} />
        <div className="flex flex-wrap items-center gap-2">
          <TonePill tone="warning" dot>
            Not connected
          </TonePill>
          <Text as="span" variant="muted">
            questions are not sent anywhere
          </Text>
        </div>
      </div>
    </SectionCard>
  )
}
