# W2-profile-a: student profile shell, Overview and Skills tabs
Own: `src/features/profile/ProfilePage.tsx`, `src/features/profile/components/`, `src/features/profile/lib/`, `src/features/profile/tabs/OverviewTab.tsx`, `src/features/profile/tabs/SkillsTab.tsx`, `src/features/profile/tabs/overview/`, `src/features/profile/tabs/skills/`.
Another agent writes `tabs/HistoryTab.tsx`, `TechnicalTab.tsx`, `CommunicationTab.tsx`, `FeedbackTab.tsx`. Every tab has exactly this shape: `export function XTab({ student }: { student: Student })`. Import them, do not write them.
Read `docs/tasks/W2-common.md` first. Original: lines 652-799 and 841-859, CSS 198-242.
- Top: navigation row (back to directory, Previous, Next, "3 of 44 (directory filter)", search another student). Order comes from the directory's own filters: `usePageFilters("students")`, rule at lines 732-734. Search: `Input` with a `datalist`, Enter or picking a name opens that profile.
- Identity card: `StudentAvatar lg`, name (`Heading level="name"`), pills (active, PM experience, experience, GitHub, rank), then `IconFact`s (team and role, email, joined, last seen).
- Below in fit mode `[280px_minmax(0,1fr)]`: left a summary card (readiness, lab progress, 4 facts, next step, why, blockers, `LevelStepper`); right `TabBar` and the tab, which scrolls by itself. The open tab is `profileTab` in `useViewStore`, so it stays when moving to the next student.
- Overview tab: lines 756-789 and the PM card 743-746. Skills tab: lines 790-799; radar with `height="lg"`; evidence as `Disclosure` with `KpiTable`.
- Shared by both agents: `components/CurrentActivity.tsx` (`{ student }`, the "nowCard" at lines 747-749) and `components/LimitedAreaNote.tsx` (`flatNote`, line 752, renders nothing when no area is flat). You write them.
