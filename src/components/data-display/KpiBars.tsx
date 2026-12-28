import { snapshot } from "@/data"
import { kpiScore } from "@/domain/students"
import type { Student } from "@/types"
import { InfoTip } from "./InfoTip"
import { ProgressRow } from "./ProgressRow"

export interface KpiBarsProps {
  student: Student
  codes: string[]
}

/** KPI scores as bars, best first. What a KPI measures is behind its info icon. */
export function KpiBars({ student, codes }: KpiBarsProps) {
  const rows = codes
    .map((code) => ({ code, score: kpiScore(student, code), definition: snapshot.kpis[code] }))
    .sort((first, second) => (second.score ?? -1) - (first.score ?? -1))

  return (
    <div className="flex flex-1 flex-col justify-evenly gap-3">
      {rows.map(({ code, score, definition }) => (
        <ProgressRow
          key={code}
          label={
            <span className="inline-flex items-center gap-1">
              {definition?.name ?? code}
              {definition && (
                <InfoTip label={`About ${definition.name}`}>
                  <span>{definition.definition}</span>
                  <span className="text-xs">
                    {code}
                    {definition.aiRated && " · rated by AI"}
                  </span>
                </InfoTip>
              )}
            </span>
          }
          value={score}
          tone={score != null && score < 50 ? "danger" : "info"}
        />
      ))}
    </div>
  )
}
