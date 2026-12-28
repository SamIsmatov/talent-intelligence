# A-filters: advanced filter bar and app frame

Own: `src/components/filters`, `src/components/layout`, `src/app`. Also create minimal placeholder pages `src/features/issues/IssuesPage.tsx` and `src/features/compare/ComparePage.tsx` if they do not exist (other agents fill them later) and route them.
The user's complaint: the old bar was thin and half empty, and filters were lying around on the pages. The new one is a real tool.

- `filterDefinitions.ts`: for every `FilterKey` one entry: label, group ("Scenarios", "Students", "Scores", "Issues"), kind (`search`, `multi`, `choice`, `range`, `period`) and options (from `@/domain/*`, with counts where cheap). `FilterControl` only maps kind -> control. No switch over keys with copied JSX.
- `FilterBar`: one row, `bg-card rounded-xl px-3 py-2.5`: search (when the page has it), the other quick filters as compact buttons ("Team: All", "Team: T01, T03", "Team: 4 selected"), then the button "Filters" with an icon and the number of filters in use. At the right the summary ("21 of 44 students") always, and "Clear all" when something is set.
  Second row only when something is set: one removable chip per filter ("Readiness: Proficient, Near Proficient ×"), wrapping. Removing a chip resets that filter. No other text, no blue banner.
- `FilterPanel`: opens at the right (shadcn `Sheet`, about 26rem wide, full width on phones). Header "Filters" and the page name. Groups with a small heading. Inside, everything is visible and directly clickable, not hidden in more dropdowns:
  `multi` = toggle chips (fill when on; a search field above when more than 12 options), `choice` = `SegmentedControl`, `range` = two-thumb `Slider` with two small number inputs, `period` = two date buttons and quick choices ("Last 30 days", "This quarter", "Running now", from the snapshot time).
  Each filter has a small "Reset" when set. Changes apply at once. A sticky footer: "Clear all" and a primary button "Show 21 students" that closes (text from `summary`).
  In the group "Scenarios" on pages about students one muted line: "Shows students who were in a matching scenario. Their scores stay the same."
- `category` is a choice of which score is used; it is never counted as a filter and gets no chip.
- Keyboard: everything reachable, Escape closes, focus returns to the button. Labels connected. Works at 360px (quick filters move into the panel under `md`, only search and "Filters" stay).
- Remove filter files that are no longer used.
  Layout:
- `AppSidebar`: `SECTION_GROUPS` with small group labels, no lines; the brand area and the footer are separated by space. "Issues" shows `OPEN_BLOCKER_COUNT` at the right as a small number (danger tone), also in its accessible name; collapsed: a small dot.
- `PageHeader`: the sample-data note becomes plain muted text with a warning dot ("Sample data, made-up students"), no pill.
- `DataNotes`: no dashed box, a quiet text button that folds out on `bg-muted`.
- `PageLayout`: `gap-4`. The page scrolls normally unless the page's own classes use `fit:`.
- Sidebar background `bg-card`, page `bg-background`.
