# W1-shell: stores, filters, layout, app
Own: `src/store`, `src/components/filters`, `src/components/layout`, `src/app`, `src/main.tsx`, `src/App.tsx` (delete it), `index.html`.
Build the store, filters and layout sections of CONTRACTS.md. Original: lines 1-15, 47-83, 176-195, 293-311, 346-364, 427-505, 1029-1051, 1134-1171.

Stores: Zustand, exactly the names in the contract. Filters belong to a page and survive navigation. Preferences: read and write localStorage `fl.theme` ("light"/"dark") and `fl.side` ("collapsed"/"expanded"),
no saved theme = follow the system, also when it changes. Theme = class `dark` on `<html>`. Chat `ask` adds the question and the fixed answer from line 1131.

`index.html`: title "Fabric Labs Talent Intelligence" with "SAMPLE · " in front, small inline script that sets the `dark` class before the first paint, an inline data-URI favicon is not needed.

App: `createHashRouter`, routes from `@/config/paths`, `/` goes to overview, unknown goes to overview, unknown student id goes to the directory. `/students/:studentId` and `/teams/:teamCode`. `TooltipProvider` around the app.
Lazy-load each page with `React.lazy` (named exports). Until wave 2 writes them, create one minimal placeholder per page that returns `<PageLayout page="...">` with an `EmptyState` "Coming soon":
`src/features/overview/OverviewPage.tsx`, `students/StudentsPage.tsx`, `profile/ProfilePage.tsx`, `scenarios/ScenariosPage.tsx`, `teams/TeamsPage.tsx`, `pipeline/PipelinePage.tsx`, `talent/TalentPage.tsx`, `trust/TrustPage.tsx`, `assistant/AssistantPage.tsx`.

Layout:
- `AppShell`: shadcn `Sidebar` with `collapsible="icon"`, controlled by the preferences store; brand mark "FL" (`bg-brand text-brand-foreground`), "Fabric Labs", "Talent intelligence"; `SECTIONS` as `NavLink`s with tooltips when collapsed (team pages highlight Teams, profiles highlight Individual Performance);
  footer: theme toggle and collapse button with the original labels. On phones the shadcn sheet with a visible menu button in the page header.
- `PageHeader`: `Heading level="page"`, question as muted text, and at the right a pill: sample data -> warning "SAMPLE DATA · made-up students", otherwise neutral "Snapshot {time} UTC".
- `PageLayout`: padding `p-4 md:p-6`. In `fit:` mode the page is exactly the window height: header, filters and notes keep their size, the body gets the rest (`fit:min-h-0 fit:flex-1`) and scrolls itself only if its content is taller. Body is a grid with `gap-3` plus `className`. Direct children must be able to shrink (`min-w-0 min-h-0`). Scroll to the top when the route changes.
- `DataNotes`: quiet dashed box, closed by default, original wording "About this data · N notes".

Filters, one component per file: `SearchFilter`, `MultiSelectFilter` (Popover + Command with checkboxes, search only when more than 6 options, "Show all" and "Done", button text rule at line 446), `SegmentedFilter` (uses `SegmentedControl`), `SelectFilter`, `DateFilter` (Popover + Calendar, value "YYYY-MM-DD", can be cleared, no timezone shift), `FilterField` (small label above a control).
`FilterBar` draws `PAGE_FILTERS[page]` in one card-like row (`bg-card border rounded-xl px-3 py-2`), all controls the same height (h-8). Labels depend on the page as in lines 458-468. Renders nothing for pages without filters.
When filtered: a full-width quiet info line "Filtered view: {summary}. Clear this page's filters".
