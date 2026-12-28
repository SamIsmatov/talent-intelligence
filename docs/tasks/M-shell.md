# M-shell: page transitions, app frame, filters in motion, quick search

Own: `src/app`, `src/components/{layout,filters}`, `src/styles/transitions.css` (new; import it in `src/styles/index.css`, the only line you may change there), `src/store/usePreferencesStore.ts`.
Read DESIGN_RULES section 13 and `src/lib/motion.ts`.

1. **Page transitions** with the browser's View Transitions through React Router (`viewTransition` on links, `navigate(to, { viewTransition: true })`). Pages load with the route's `lazy` (not `React.lazy` + `Suspense`) so the new page is ready before the old one leaves; preload a page when its menu item is hovered or focused.
   Before each navigation set `data-nav` on `<html>`: `down` or `up` (by order in the menu), `open` (to a detail page), `close` (back from a detail page). Browser back and forward too.
   `transitions.css`: sidebar and page frame have their own `view-transition-name` and stand still. Page body: `down`/`up` = the old page is pushed out with a slight shrink and darkening while the new one slides over it with a clipped edge, about 420ms; `open`/`close` = the rest of the page recedes and returns while the shared elements (`student-photo`, `student-name`, `student-score`, `team-title`, `team-score`) travel. The page title changes by rolling. Same-page query or filter changes have no page transition.
   Browsers without support just switch. Reduced motion: no transition. Quick clicks on several menu items must not break anything.
2. **Theme switch**: the new theme opens as a growing circle from the button (view transition with `clip-path`).
3. **Sidebar**: travelling highlight on the active item, icons react to hover, labels slide in and out when it collapses; the blocker number rolls. `MotionConfig reducedMotion="user"` around the app.
4. **Filters**: chips enter and leave as a `MotionList`, the row's height follows; the number on "Filters" and the summary count roll; quick filter popovers grow out of their button; the panel's groups come in one after another; toggle chips press and fill.
   `score` gets a range slider with a histogram of the students' scores behind it (idea: `.agy/refs/arc-range-histogram-slider.txt`): the selected part of the histogram is coloured, bars outside are pale. The other ranges stay plain sliders.
5. **Quick search** (`Ctrl K` / `Cmd K`, and a field-like button at the top of the sidebar): one dialog that finds students, teams, scenarios and pages; arrow keys with a travelling highlight, Enter opens (scenario: sets `scenarioKey`). Idea: `.agy/refs/interior-command-palette.txt`. Files in `src/components/layout`. Base it on the shadcn `Sheet`'s primitive (`@base-ui/react/dialog`), no new packages.
6. Route the pages `issues`, `compare` and `explore` (`src/features/explore/ExplorePage.tsx` is written by another agent; create a placeholder only if missing).
