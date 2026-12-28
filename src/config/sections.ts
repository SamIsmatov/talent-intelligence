import {
  CircleAlert,
  LayoutDashboard,
  type LucideIcon,
  Table2,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  User,
  Users,
  Workflow,
} from "lucide-react"
import type { PageKey } from "@/types"
import { paths } from "./paths"

export interface Section {
  page: PageKey
  path: string
  title: string
  question: string
  icon: LucideIcon
}

/** Sidebar order and groups. */
export const SECTION_GROUPS: { label: string; sections: Section[] }[] = [
  {
    label: "",
    sections: [
      {
        page: "overview",
        path: paths.overview,
        title: "Executive Overview",
        question: "Where does Fabric Labs stand today, and who is closest to client-ready?",
        icon: LayoutDashboard,
      },
      {
        page: "issues",
        path: paths.issues,
        title: "Issues",
        question: "What needs action now, who should do it, and what is it blocking?",
        icon: CircleAlert,
      },
    ],
  },
  {
    label: "People",
    sections: [
      {
        page: "students",
        path: paths.students,
        title: "Individual Performance",
        question: "What has each student shown, and what is the evidence?",
        icon: User,
      },
      {
        page: "talent",
        path: paths.talent,
        title: "Talent Identification",
        question: "Who is ready for a real client project, and why?",
        icon: Trophy,
      },
      {
        page: "compare",
        path: paths.compare,
        title: "Compare Students",
        question: "How do two to four students compare?",
        icon: Scale,
      },
    ],
  },
  {
    label: "Delivery",
    sections: [
      {
        page: "scenarios",
        path: paths.scenarios,
        title: "Scenario Performance",
        question: "How did each scenario go, and who contributed?",
        icon: Target,
      },
      {
        page: "teams",
        path: paths.teams,
        title: "Team Performance",
        question: "How do teams compare, and which individuals stand out within them?",
        icon: Users,
      },
      {
        page: "pipeline",
        path: paths.pipeline,
        title: "Scenario Pipeline",
        question: "What is planned, running and finished, and what is coming up next?",
        icon: Workflow,
      },
    ],
  },
  {
    label: "Data",
    sections: [
      {
        page: "explore",
        path: paths.explore,
        title: "Explore",
        question: "Build your own table, then press a value to see who is behind it.",
        icon: Table2,
      },
      {
        page: "assistant",
        path: paths.assistant,
        title: "Ask AI",
        question: "Ask about students and scenarios in plain language. The data agent is not connected yet.",
        icon: Sparkles,
      },
      {
        page: "trust",
        path: paths.trust,
        title: "Data Trust",
        question: "Is the data complete and up to date?",
        icon: ShieldCheck,
      },
    ],
  },
]

const SECTIONS: Section[] = SECTION_GROUPS.flatMap((group) => group.sections)

/** Title and question of every page, including the ones that are not in the sidebar. */
export const PAGE_INFO = {
  ...Object.fromEntries(SECTIONS.map(({ page, title, question }) => [page, { title, question }])),
  profile: {
    title: "Student profile",
    question: "Everything one student has shown, with the evidence.",
  },
} as Record<PageKey, { title: string; question: string }>
