# A-domain: filters, readiness, issues, schedule

Own: `src/domain` (all `.ts`, new tests in `src/domain/__tests__`, but not `parity.test.ts` and `golden.json`), `src/store`.
Build the changed and new parts of CONTRACTS.md: `filters.ts`, `readiness.ts`, `schedule.ts`, `progress.ts`, `kpis.ts`, `issues.ts`, and the stores (`usePageFilters` reads `PAGE_FILTERS[page].all`, `isFilterSet`; new fields in `useViewStore`. `TableSort` is defined in `src/store/tableSort.ts`; the components import it from there).

Rules:

- Meaning of each filter: `src/types/filters.ts`. OR inside one filter, AND between filters. `score` uses the category's score; with a range that is not full, students without that score drop out. `coverage` is in percent.
  `roles`: "Project manager" = has PM runs (`pmRuns`), "Engineer" = has a run as engineer. `experience` = `experienceOf`. `nextSteps`: derive the kind from the same logic as `nextStep` (add `nextStepKind(student)` to `scoring.ts`, no string parsing).
  `marks`: "Pending" = a completed, assessed run without an individual mark; "Complete" = has completed runs and none pending. `assessment`: "Waiting" = completed without a facilitator assessment; "Assessed" = assessed.
  `facilitatorScore` = the run's facilitator score. For students, run filters must all match on the same run.
- `filterView`: with a student filter set, runs are limited to runs that a shown student was in.
- The parity test must stay green.
- Write `filters.test.ts`: for every page and every key in `PAGE_FILTERS[page].all` (except `search`, `severities`, `issueTypes`, `owners`, `category`) a sensible value changes `filterView`; the same for the Issues page with `findIssues` and all its keys. If a key cannot change anything with today's data, say so in the report and test it with a made-up object.
- `readiness.ts`: thresholds 75, 70 and `REQUIRED_LEVELS` as named constants. `gap` is a short text: "6.5 points", "Hard", "1 open high alert".
- `schedule.ts`: a run from 24 Dec to 6 Jan has 14 days. Notes like "63% done, 76% of the time used".
- `issues.ts`. One issue per real problem, never one per student when they share a cause. `action` starts with a verb. Types:
  Assessment missing (Blocker, Facilitator: completed run without assessment, with the students it holds back), Data source (Blocker when failed, else Warning, Data team), Data conflict (Warning, Data team),
  Team too large (Warning, Facilitator, more than 6 members), Unassigned tickets (Warning, Project manager, running runs only), Behind schedule (Warning, Project manager), On hold (Warning, Facilitator), Mark pending (Warning, Facilitator, one per run, with students),
  Retake needed (Warning, Student: `nextStepKind` is "Retake"), Low score (Warning, Student: overall under 50 and not already a retake issue).
  Severity order, then number of students, then title. `search` looks in title, detail and student names. Student filters do not apply here.
  Do not use the students' `openAlerts`: the same team alert is repeated for each member.
