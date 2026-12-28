import { Fragment } from "react"
import { TeamLink } from "./TeamLink"

export interface TeamLinksProps {
  codes: string[]
}

export function TeamLinks({ codes }: TeamLinksProps) {
  if (!codes.length) return null

  return (
    <>
      {codes.map((code, index) => (
        <Fragment key={code}>
          {index > 0 && ", "}
          <TeamLink code={code} />
        </Fragment>
      ))}
    </>
  )
}
