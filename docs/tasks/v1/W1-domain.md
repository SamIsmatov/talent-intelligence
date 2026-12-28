# W1-domain: business rules
Own: `src/domain/*.ts` (not `src/domain/__tests__`).
Build every file in the `domain/` section of CONTRACTS.md. Pure TypeScript, no React.
Original: lines 317-425, 537-546, 561-564, 640-715, 739-742 of `.agy/original.html`. Field names changed: see `src/types` and `src/data/mappers`.

Decisions:
- `src/domain/__tests__/parity.test.ts` compares with the original's own results. `npx vitest run` must pass. Never edit the test or golden.json.
- `participation` differs from the original on purpose: `on_hold` is "On hold", not "Left before end".
- `runResult` tones: passed success, awaiting warning, "Below 60" danger, everything else neutral. `nextStep`: ok -> success, warn -> warning, bad -> danger, "" -> neutral.
- `levelProgress`: passed success, in progress info, awaiting assessment warning, "below 60 · retake" danger, not started neutral.
  `optional` = not in REQUIRED_LEVELS. Use the original's filter for which levels appear.
- Percentages like 60% and 40% must be whole numbers (round them; 0.6 * 100 can print 60.00000001).
- Keep each function short with full words as names. No single-letter names except in one-line callbacks' index.
