# Fabric Labs Talent Intelligence

Dashboard for student and team performance in the Fabric Labs training program.
React, TypeScript, Vite, Tailwind, shadcn (UI and charts), Motion. The data is made-up sample data.

**Live demo:** https://samismatov.github.io/talent-intelligence/ (updated by every push to `main`)

```
npm install
npm run dev
```

| Command                         | What it does                                                      |
| ------------------------------- | ----------------------------------------------------------------- |
| `npm run dev`                   | local server                                                      |
| `npm run build`                 | checks the rules and types, then builds to `dist/`                |
| `npm run check`                 | types, lint, design rules and tests                               |
| `npm run data:import -- <file>` | replaces the sample data with a new snapshot (`.html` or `.json`) |

## Where things are

| I want to change                     | Go to                        |
| ------------------------------------ | ---------------------------- |
| a colour                             | `src/styles/tokens.css`      |
| what a colour means                  | `src/lib/tones.ts`           |
| a page                               | `src/features/<page>/`       |
| a shared card, table, badge or chart | `src/components/`            |
| a calculation or readiness rule      | `src/domain/`                |
| the menu or page titles              | `src/config/sections.ts`     |
| which filters a page has             | `src/config/pageFilters.ts`  |
| the speed of animations              | `src/lib/motion.ts`          |
| page transitions                     | `src/styles/transitions.css` |
| what counts as an issue              | `src/domain/issues.ts`       |
| the data                             | `public/data/*.json`         |

Some tests check numbers of this sample (`src/domain/__tests__`, mainly `parity.test.ts` with `golden.json`
and `readiness.test.ts`). After importing other data, remove or update them.

Read [docs/DESIGN_RULES.md](docs/DESIGN_RULES.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) before you add a page.
