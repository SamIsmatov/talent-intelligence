export interface DragState {
  pointer: number
  index: number | null
  grab: number
  x: number
  raw: number
  samples: { t: number; p: number }[]
}

const HISTOGRAM_STRETCH = 10
export const HISTOGRAM_BIN_SNAP_PX = 4

export function physicalSpring({ visualDuration, bounce }: { visualDuration: number; bounce: number }) {
  const root = (2 * Math.PI) / (visualDuration * 1.2)
  return {
    type: "spring" as const,
    stiffness: root * root,
    damping: 2 * (1 - bounce) * root,
    restDelta: 0.002,
    restSpeed: 0.02,
  }
}

export function rubberBand(distance: number, limit = HISTOGRAM_STRETCH): number {
  return Math.sign(distance) * (1 - 1 / ((Math.abs(distance) * 0.55) / limit + 1)) * limit
}

export function projectVelocity(velocity: number): number {
  return velocity * 0.099
}

export function clampRange(value: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, value))
}

export function decimalsOf(value: number): number {
  return (String(value).split(".")[1] ?? "").length
}

/** Counts values into equal bins between `min` and `max`. The last bin keeps `max`. */
export function buildHistogram(data: readonly number[], min: number, max: number, bins: number): number[] {
  const counts = new Array<number>(bins).fill(0)
  const width = (max - min) / bins || 1
  for (const item of data) {
    if (item >= min && item <= max) {
      const idx = Math.min(bins - 1, Math.floor((item - min) / width))
      counts[idx] += 1
    }
  }
  return counts
}
