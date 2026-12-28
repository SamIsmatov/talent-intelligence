import { paths } from "@/config/paths"
import { TextLink } from "./TextLink"

export interface TeamLinkProps {
  code: string
}

export function TeamLink({ code }: TeamLinkProps) {
  return <TextLink to={paths.team(code)}>{code}</TextLink>
}
