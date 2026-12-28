import { PageLayout } from "@/components/layout/PageLayout"
import { Reveal } from "@/components/motion/Reveal"
import { AssistantChatCard } from "./components/AssistantChatCard"
import { HowItWorksCard } from "./components/HowItWorksCard"
import { TryAskingCard } from "./components/TryAskingCard"

export function AssistantPage() {
  return (
    <PageLayout
      page="assistant"
      className="fit:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)] fit:grid-rows-[minmax(0,1fr)]"
    >
      <Reveal index={0} className="min-h-0 fit:h-full">
        <AssistantChatCard />
      </Reveal>
      <div className="grid auto-rows-max content-start gap-4 fit:overflow-y-auto">
        <Reveal index={1}>
          <TryAskingCard />
        </Reveal>
        <Reveal index={2}>
          <HowItWorksCard />
        </Reveal>
      </div>
    </PageLayout>
  )
}
