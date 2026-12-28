import { TabView } from "@/components/data-display/TabView"
import { isProfileTabKey, PROFILE_TABS, type ProfileTabKey } from "@/features/profile/lib/profileTabs"
import { CommunicationTab } from "@/features/profile/tabs/CommunicationTab"
import { FeedbackTab } from "@/features/profile/tabs/FeedbackTab"
import { HistoryTab } from "@/features/profile/tabs/HistoryTab"
import { OverviewTab } from "@/features/profile/tabs/OverviewTab"
import { SkillsTab } from "@/features/profile/tabs/SkillsTab"
import { TechnicalTab } from "@/features/profile/tabs/TechnicalTab"
import { useViewStore } from "@/store/useViewStore"
import type { Student } from "@/types"

export interface ProfileTabsProps {
  student: Student
}

export function ProfileTabs({ student }: ProfileTabsProps) {
  const profileTab = useViewStore((state) => state.profileTab)
  const setView = useViewStore((state) => state.set)
  const activeTab: ProfileTabKey = isProfileTabKey(profileTab) ? profileTab : "overview"

  return (
    <TabView
      label="Student profile sections"
      tabs={PROFILE_TABS}
      value={activeTab}
      onChange={(tab) => setView({ profileTab: tab })}
      resetKey={student.id}
      toEdge
    >
      {activeTab === "overview" && <OverviewTab student={student} />}
      {activeTab === "skills" && <SkillsTab student={student} />}
      {activeTab === "history" && <HistoryTab student={student} />}
      {activeTab === "tech" && <TechnicalTab student={student} />}
      {activeTab === "comm" && <CommunicationTab student={student} />}
      {activeTab === "feedback" && <FeedbackTab student={student} />}
    </TabView>
  )
}
