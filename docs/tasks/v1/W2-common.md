# Rules for every page task

Also read this file. The shared components exist now: read their real code before you start. They are frozen.

- The page file is `src/features/<page>/<Page>Page.tsx` (replace the placeholder). It reads filters with `usePageFilters`, gets data from `@/domain` and `@/data`, and arranges cards.
  Each card is its own file in `components/`. Put table columns inside the card component that uses them, or, if long, small cell components in their own files.
- Calculations only this page needs go to `lib/*.ts` as plain functions with full names. JSX files contain no maths.
- The page component is under 80 lines, card components under 120.
- Layout classes only. `npm run check:rules` rejects colour, font, padding, margin, border classes in features.
- Same content, order and wording as the original, including tooltips (`title`), empty states and the notes under "About this data". Original notes contain `<b>`: use `<Text as="span" variant="strong">`.
- Use the original's fit layout (CSS lines 268-292) with the `fit:` prefix, for example `className="fit:grid-cols-[minmax(0,1.8fr)_minmax(330px,1fr)] fit:grid-rows-[minmax(0,1fr)]"`. Under that size cards stack; give charts `height="md"` only if their card has no height of its own.
- Statuses always come from `runStatusLabel` and `participation`. The original wrote "Running" for planned and on-hold runs; that was a mistake and must not come back.
- Links between pages use `StudentLink`, `TeamLink` or `paths`.
- Demo rows and conflicts never appear with today's data (the list is empty) but must be built.
- The page filter summary (`filterSummary`) is the text after "Filtered view: " at lines 473-476 of the original.
