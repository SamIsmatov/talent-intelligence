# W2-pipeline: Scenario Pipeline
Own: `src/features/pipeline`. Read `docs/tasks/W2-common.md` first. Original: lines 947-980, CSS 281-282.
- Four `KanbanColumn`s in `RUN_STATUS_ORDER` (2 per row on tablets, 1 on phones), then timeline (`Timeline`, tone success for completed, info for running, teal planned, warning on hold; `now` = SNAPSHOT_TIME; `ToneLegend` under it) and upcoming milestones with the reconcile list for demo rows.
- In fit mode the two rows share the height equally, columns and cards scroll inside.
- Planned and on-hold cards show the planned weeks only.
