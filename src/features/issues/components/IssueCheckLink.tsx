import { useNavigate } from "react-router-dom"
import { TextLink } from "@/components/entities/TextLink"
import { Button } from "@/components/ui/button"
import { paths } from "@/config/paths"
import type { Issue } from "@/domain/issues"
import { useViewStore } from "@/store/useViewStore"
import { issueCheckTarget } from "../lib/issues"

export interface IssueCheckLinkProps {
  issue: Issue
}

export function IssueCheckLink({ issue }: IssueCheckLinkProps) {
  const navigate = useNavigate()
  const setView = useViewStore((state) => state.set)
  const target = issueCheckTarget(issue)

  if (target.kind === "scenario") {
    return (
      <Button
        type="button"
        variant="link"
        size="sm"
        onClick={() => {
          setView({ scenarioKey: target.runCode })
          navigate(paths.scenarios, { viewTransition: true })
        }}
      >
        {target.label}
      </Button>
    )
  }

  if (target.kind === "student") {
    return <TextLink to={paths.student(target.studentId)}>{target.label}</TextLink>
  }

  if (target.kind === "team") {
    return <TextLink to={paths.team(target.teamCode)}>{target.label}</TextLink>
  }

  return <TextLink to={paths.trust}>{target.label}</TextLink>
}
