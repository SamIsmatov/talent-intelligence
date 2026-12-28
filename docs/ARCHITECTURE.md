# Architecture

Vite, React 19, TypeScript, Tailwind 4, shadcn (`base-nova` style = **Base UI**: use the `render` prop, there is no `asChild`),
Recharts through shadcn's `chart`, Zustand, React Router (hash routes).

## Folders

```
src/
  types/        TypeScript models only
  lib/          tiny pure helpers: format, tones
  data/         loads `public/data/*.json`, mappers -> one typed `snapshot`
  domain/       business rules as pure functions: readiness, scoring, filters. No React
  config/       navigation, paths, which filters each page has
  store/        Zustand stores: state that survives page changes
  components/
    ui/           shadcn files, from shadcn, changed only to remove borders. Do not edit
    text/ badges/ cards/ entities/ data-display/ charts/ visuals/ filters/ layout/
    skeletons/    loading placeholder per page (skeletonLayouts.ts)
  features/     one folder per page
    <page>/
      <Page>Page.tsx     the page: picks data, arranges cards
      components/        one card or block per file
      lib/               calculations only this page needs
  app/          App and routes
  styles/       tokens.css (all colours) and index.css
```

## Imports go one way **[auto]**

`types <- lib <- data <- domain <- config <- store <- components <- features <- app`

- A layer imports only from layers to its left. A feature never imports another feature.
- `public/data/*.json` is fetched only by `src/data` (`loadSnapshot`, from `readSnapshot`), all files in parallel.
- `app/router.ts` waits for `dataReady()` (`app/startup.ts`: data + font) before it imports any page. A page shows its skeleton meanwhile.
  `preloadAllRoutes()` then loads all page code in the background.
- Start-up code (`main.tsx`, `App`, `AppShell`, sidebar) must not import `domain` statically. The sidebar counts blockers with a dynamic import after `loadSnapshot()`.
- Tests load the same files from disk through `src/data/testSetup.ts` (set in `vite.config.ts`).
- Use `@/` for other folders and `./` for the same folder. No `../..`.

## Files **[auto]**

- One component per `.tsx` file, and the file has the component's name. Exception: `components/ui`.
- Named exports only, no default exports. A component file exports only the component (and its types).
- Helpers and constants go to a `.ts` file. No `.tsx` over 150 lines: split it.
- No barrel `index.ts` files except `types/` and `data/`.

## Code style

- `interface XProps` above the component, destructured props, function declarations.
- No comments that repeat the code. No `any`, no `eslint-disable`, no `as` casts to silence errors.
- No `useEffect` for derived data: calculate during render. No `useMemo` unless it is needed.
- State needed after leaving a page goes to a store, never `useState`.
- "Now" is always the snapshot time (`SNAPSHOT_TIME` in `domain/time.ts`), never `Date.now()`.

## New data

`npm run data:import -- <snapshot.html|json>` rewrites `public/data`.
