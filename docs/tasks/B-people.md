# B-people: student directory and student profile

Own: `src/features/students`, `src/features/profile`. Read `docs/tasks/B-common.md` first.
**Directory**: count and order line stays; add a `SegmentedControl` or `OptionMenu` "Sort by" (Readiness, Overall score, Name, Last activity). Cards without lines.
**Profile**, the user's marked problems:

1. The summary card at the left had a big empty space under it. It must be as high as the free height (`fit:h-full`, no `self-start`) and its content must fill it: a flex column. From top to bottom: readiness and lab progress; the four facts; "Ready for a client?" with one `TargetRow` per rule from `readinessRules` (score 78.4 of 75, Technical 83 of 70, levels 3 of 3, blockers) so one sees what is missing; next step and why; and `LevelStepper direction="vertical"` that takes the remaining height. If the window is too short, the card scrolls. Under the `fit:` size it is a normal card.
2. History tab: "Progress over time" is no line chart any more. It becomes `SprintProgress` with `scenarioProgress(student)`: one row per scenario, sprints from left to right, full card width.
3. Level boxes and all pills follow the new look (they come from the shared components). The identity card: status with a dot, everything else plain muted text separated by space, no row of tags: PM experience, experience, GitHub, rank, team, email, joined, last seen in two calm lines.
4. Overview tab: use the space better. Performance summary, current activity, strengths, development areas and latest scenario without half-empty cards. Strengths and development areas may share one card with two columns.
5. The tables on all tabs get `sortValue`.
6. Motion: on the profile, photo, name and score are `SharedElement`s (`student-photo`, `student-name`, `student-score`, always active there) so they arrive from the directory card. Previous and Next slide the whole profile sideways in that direction (`SwapView` with the student id, or a view transition), not a jump. "Sort by" in the directory makes the cards travel (`MotionList`).
