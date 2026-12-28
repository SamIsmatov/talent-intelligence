# W2-profile-b: History, Technical, Communication and Feedback tabs
Own: `src/features/profile/tabs/HistoryTab.tsx`, `TechnicalTab.tsx`, `CommunicationTab.tsx`, `FeedbackTab.tsx` and the folders `tabs/history/`, `tabs/technical/`, `tabs/communication/`, `tabs/feedback/` (cards and `lib` files of each tab).
Another agent writes everything else in `src/features/profile`. Every tab has exactly this shape: `export function XTab({ student }: { student: Student })`.
Read `docs/tasks/W2-common.md` first. Original: lines 800-839 and 855-857, KPI code lists at 710-711.
- History: progression (`LevelStepper` and the rule text), all scenarios table (11 columns, scrolls inside the card), progress over time (`TrendLineChart height="md"`, one line per run with sprint data, keys `run0`, `run1`, tones from `SERIES_TONES`, rows "Sprint 1", "Sprint 2").
- Technical: KPI table, task delivery now (`@/features/profile/components/CurrentActivity`, `{ student }`, written by the other agent) with the per-scenario table, experience evidence table and the two notes (use `BulletList`).
- Communication: two KPI tables, attendance table with `participation`.
- Feedback: mentor feedback, scenario assessments with rubric `Disclosure`, strengths, improvement areas (`SkillList`), development goals (`BulletList`, rules at 824-829 in `tabs/feedback/developmentGoals.ts`).
