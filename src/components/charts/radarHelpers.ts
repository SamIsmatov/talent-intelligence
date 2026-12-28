import type { RadarPoint } from "recharts"

export interface RadarSegment {
  key: number
  x1: number
  y1: number
  x2: number
  y2: number
}

function isKnownRadarPoint(point: RadarPoint): boolean {
  return typeof point.value === "number" && Number.isFinite(point.value)
}

export function getRadarSegments(points: readonly RadarPoint[]): {
  allKnown: boolean
  segments: RadarSegment[]
} {
  const known = points.map(isKnownRadarPoint)
  const allKnown = points.length > 0 && known.every(Boolean)
  if (allKnown) {
    return { allKnown: true, segments: [] }
  }
  const segments: RadarSegment[] = []
  for (let i = 0; i < points.length; i += 1) {
    const next = (i + 1) % points.length
    if (known[i] && known[next]) {
      segments.push({
        key: i,
        x1: points[i].x,
        y1: points[i].y,
        x2: points[next].x,
        y2: points[next].y,
      })
    }
  }
  return { allKnown: false, segments }
}
