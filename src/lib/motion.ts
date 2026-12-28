/** The only timings in the app. Based on the motion tokens of Arc UI (MIT), see THIRD_PARTY.md. */

export const EASE = {
  enter: [0.16, 1, 0.3, 1],
  exit: [0.7, 0, 0.84, 0],
  move: [0.65, 0, 0.35, 1],
} as const

export const SPRING = {
  /** presses, toggles, thumbs, small marks */
  snappy: { type: "spring", visualDuration: 0.2, bounce: 0.15 },
  /** panels, heights, rows that change place */
  smooth: { type: "spring", visualDuration: 0.35, bounce: 0 },
  /** a highlight that travels, shapes that change into each other */
  morph: { type: "spring", visualDuration: 0.3, bounce: 0.12 },
  /** numbers and bars that grow */
  grow: { type: "spring", visualDuration: 0.7, bounce: 0 },
} as const

/** Seconds between neighbours. `staggerDelay` keeps the whole group under 0.4 s. */
export const STAGGER = 0.035
export const staggerDelay = (index: number, count = 12) =>
  Math.min(index, count) * Math.min(STAGGER, 0.4 / Math.max(count, 1))
