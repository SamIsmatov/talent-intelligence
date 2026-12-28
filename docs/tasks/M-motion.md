# M-motion: the motion components, and motion in the basics

Own: `src/components/motion` (new), `src/components/{text,badges,cards,entities,data-display}`.
Build `components/motion` from CONTRACTS.md with `motion/react` and `src/lib/motion.ts`. Read DESIGN_RULES section 13 first. References (read, adapt, do not copy style): `.agy/refs/interior-segmented-control.txt`, `interior-sortable-table.txt`, `interior-press-depth.txt`, `interior-accordion.txt`, `arc-animated-counter.txt`, `arc-text-morph.txt`, `arc-expandable-card.txt`.

- `AnimatedNumber`: digits roll like a counter, width follows, `tabular-nums`; the real text is there for screen readers and copy.
- `SwapView`: old content leaves towards one side, new comes from the other (about 24px, with a short blur and clip), height animates; no jump, no double scrollbar; `AnimatePresence mode="popLayout"`.
- `MotionList`: `layout="position"`, enter with stagger, leave by shrinking away, reorder by travelling. Stays smooth with 50 items. No enter animation again when only the order changes.
- `Reveal`: first load only (a module-level set of page keys or `initial={false}` after mount), rises 12px with scale 0.985 and a clip from below; not when filters change.
- `GrowBar`: animates `scaleX`/`clip-path`, never `width` with layout cost; keeps rounded ends; new value -> moves from the old one.
- `Pressable`, `TravelHighlight`, `SharedElement`, `useOpenTransition` (React Router's `useViewTransitionState`).
  Then use them:
- `SegmentedControl` and `TabView`: travelling highlight whose front edge leads and back edge follows; `TabView` puts the panel into `SwapView` with the direction from the tab order.
- `DataTable`: when the sort changes, rows travel to their new place (`motion.tr layout="position"`); the arrow turns; new and removed rows open and close. Off above 80 rows.
- `Disclosure`: height opens with the content sliding in under the title, chevron turns. `ItemList`: `MotionList`. `KpiCard`: numbers through `AnimatedNumber` when the value is a number. `ScoreBadge` stays still (too many). `ProgressRow`, `TargetRow`: `GrowBar`, the target mark drops in last.
- `OptionMenu`: opens growing out of its button (transform origin), the highlight travels between options, the button label changes by rolling up or down.
- `SectionCard` is wrapped in `Reveal`. All links (`TextLink`, `StudentLink`, `TeamLink`, `TonePill to`) pass `viewTransition` to the router link.
  Everything works with the keyboard as before and is instant with reduced motion. Tests: `npx vitest run` stays green.
