# W4-filters: keyboard and labels in the filter bar
Own: `src/components/filters/`, `src/components/data-display/SegmentedControl.tsx`. Keep the look exactly as it is.
Background: `.agy/reports/W3-a11y.md` findings 1, 2 and 6. Check each against the code first, then fix:
1. `MultiSelectFilter`: every option reachable and togglable by keyboard, also when there is no search field (6 options or fewer); when it opens, focus the search field or the first option; Enter or Space on "Show all" and "Done" does only that; Escape closes and focus returns to the button.
   Correct roles for a multi-select list. The button's accessible name contains the label and the current value.
   If `cmdk` fights this, use plain checkbox rows (shadcn `Checkbox` inside a `label`) with a simple filter `Input`; simpler is better.
2. `DateFilter`: after clearing, focus returns to the button. Opening puts focus on the selected day, or today's snapshot day (`SNAPSHOT_TIME` in `@/domain/time`), and the calendar opens on that month. Arrow keys move between days: `src/components/ui/calendar.tsx` may be edited only if its day button really loses the ref.
   The "to" button's accessible name says what it belongs to ("Reporting period: to", "Timeline: to") while the visible label stays "to".
3. `SegmentedFilter` and `SelectFilter`: label connected to the control, and the select's name includes its value.
Also: the calendar must not let "to" be before "from" and the other way round, if that is a small change with react-day-picker's `disabled`.
