# W2-talent: Talent Identification
Own: `src/features/talent`. Read `docs/tasks/W2-common.md` first. Original: lines 982-1027, CSS 223 and 285.
- Left: ranking table with every column of the original (sorted by readiness class, then the chosen category's score; `minScore` applies). Student cell: link, PM badge, reason as caption.
- Right (about a third, min 330px): shortlists card (`SegmentedControl` with the short names, selection = `shortlist` in `useViewStore` by full name, scrolls inside) and evidence coverage (`ProgressRow`s, "38 / 44" as `display`).
- `lib/shortlists.ts` builds the 11 lists as data: `{ name, shortName, description, students }`. The value at the right of each row is a small component `ShortlistValue.tsx` that switches on the list name.
