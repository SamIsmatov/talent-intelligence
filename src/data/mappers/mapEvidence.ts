import type { Assessment, Criterion, DataSource, Gate, Snapshot } from "@/types"
import type { RawAssessment, RawCriterion, RawGate, RawKpis, RawSource } from "../rawTypes"

export const mapAssessment = (raw: RawAssessment): Assessment => ({
  runCode: raw["Run Code"],
  assessedOn: raw["Assessed On"],
  summary: raw["Assessment Summary"],
})

export const mapCriterion = (raw: RawCriterion): Criterion => ({
  runCode: raw["Run Code"],
  id: raw["Criterion Id"],
  name: raw["Criterion Name"],
  level: raw["Criterion Level"],
  justification: raw["Criterion Justification"],
  cappedByGate: raw["Capped By Gate"],
})

export const mapGate = (raw: RawGate): Gate => ({
  runCode: raw["Run Code"],
  id: raw["Gate Id"],
  triggered: raw["Gate Triggered"],
  note: raw["Gate Note"],
})

export const mapSource = (raw: RawSource): DataSource => ({
  name: raw.source,
  status: raw.status,
  loadedAt: raw.loaded,
  rowCount: raw.rows,
  detail: raw.detail,
})

export const mapKpis = (raw: RawKpis): Snapshot["kpis"] =>
  Object.fromEntries(
    Object.entries(raw).map(([code, kpi]) => [
      code,
      { name: kpi.name, definition: kpi.definition, aiRated: kpi.ai },
    ]),
  )
