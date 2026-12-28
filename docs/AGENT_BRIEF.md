# Brief for every agent

You are one of several agents working in this folder at the same time. The app exists already; this round changes its design and adds pages.

1. Read, in this order: `docs/DESIGN_RULES.md` (new version), `docs/ARCHITECTURE.md`, `docs/CONTRACTS.md` (updated), your task file. Then read the current code you will change.
2. **Write only the files your task owns.** Never touch `package.json`, configs, `docs/`, `scripts/`, `src/types`, `src/data`, `src/lib`, `src/styles`, `src/config`,
   `src/components/ui`, `golden.json`, or another agent's files. No installs. No git commands.
3. Do all the work yourself: no subagents, no `agy`, no dev server.
4. Imports from files another agent is still changing are fine: trust `docs/CONTRACTS.md`. Ignore errors outside your files.
5. shadcn here is the **Base UI** version. Read the file in `src/components/ui` before you use it. There is no `asChild`, use `render`.
6. Delete files and exports that your change makes unused.
7. Before you finish, run and fix until your own files are clean: `npx tsc -p tsconfig.app.json --noEmit --incremental false`, `npx oxlint <your folders>`,
   `node scripts/check-rules.mjs <your folders>`, `npx prettier --write <your files>`.
8. Write `.agy/reports/<TASK>.md`, at most 40 lines: files written, "Missing" (anything the contracts lack), open doubts.
   Your last chat line: `DONE <TASK>` or `BLOCKED <TASK> <reason>`.
