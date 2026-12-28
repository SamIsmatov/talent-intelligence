import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { MotionConfig } from "motion/react"
import { describe, expect, it } from "vitest"
import { TonePill } from "@/components/badges/TonePill"
import { KpiCard } from "@/components/cards/KpiCard"
import { SectionCard } from "@/components/cards/SectionCard"
import { DataTable } from "@/components/data-display/DataTable"
import type { DataColumn } from "@/components/data-display/dataColumn"
import { Disclosure } from "@/components/data-display/Disclosure"
import { ItemList } from "@/components/data-display/ItemList"
import { ItemRow } from "@/components/data-display/ItemRow"
import { OptionMenu } from "@/components/data-display/OptionMenu"
import { ProgressRow } from "@/components/data-display/ProgressRow"
import { SegmentedControl } from "@/components/data-display/SegmentedControl"
import { TabView } from "@/components/data-display/TabView"
import { TargetRow } from "@/components/data-display/TargetRow"
import { StudentLink } from "@/components/entities/StudentLink"
import { TeamLink } from "@/components/entities/TeamLink"
import { TextLink } from "@/components/entities/TextLink"
import { AnimatedNumber } from "./AnimatedNumber"
import { splitNumberParts } from "./animatedNumberParts"
import { GrowBar } from "./GrowBar"
import { MotionList } from "./MotionList"
import { Pressable } from "./Pressable"
import { Reveal } from "./Reveal"
import { claimRevealOrder, isPageRevealed, schedulePageRevealed } from "./RevealContext"
import { SharedElement } from "./SharedElement"
import { SwapView } from "./SwapView"
import { TravelHighlight } from "./TravelHighlight"
import { useOpenTransition } from "./useOpenTransition"

function renderInRouter(node: React.ReactNode, initialEntry = "/overview"): string {
  const router = createMemoryRouter([{ path: "*", element: node }], {
    initialEntries: [initialEntry],
  })
  return renderToStaticMarkup(createElement(RouterProvider, { router }))
}

describe("motion components", () => {
  it("splits numbers by place value so carries preserve column keys", () => {
    expect(splitNumberParts(9, 0)).toEqual([{ kind: "digit", key: "i0", digit: 9 }])
    expect(splitNumberParts(10, 0)).toEqual([
      { kind: "digit", key: "i1", digit: 1 },
      { kind: "digit", key: "i0", digit: 0 },
    ])
    expect(splitNumberParts(-12.5, 1)).toEqual([
      { kind: "symbol", key: "sign", text: "-" },
      { kind: "digit", key: "i1", digit: 1 },
      { kind: "digit", key: "i0", digit: 2 },
      { kind: "symbol", key: "dot", text: "." },
      { kind: "digit", key: "f0", digit: 5 },
    ])
  })

  it("renders AnimatedNumber with single readable value and NotAvailable for null", () => {
    const html = renderToStaticMarkup(<AnimatedNumber value={73.5} digits={1} suffix="%" />)
    expect(html).toContain(">73.5%<")
    expect(html).toContain("tabular-nums")
    expect(html).toContain('aria-hidden="true"')

    const missingHtml = renderToStaticMarkup(<AnimatedNumber value={null} />)
    expect(missingHtml).toContain("n/a")
  })

  it("renders GrowBar using clip-path and respects reduced motion", () => {
    const reducedHtml = renderToStaticMarkup(
      <MotionConfig reducedMotion="always">
        <GrowBar percent={75} tone="success" />
      </MotionConfig>,
    )
    expect(reducedHtml).toContain("bg-success")
    expect(reducedHtml).toContain("inset(0% 25.00% 0% 0% round 9999px)")

    const clampedHtml = renderToStaticMarkup(
      <MotionConfig reducedMotion="always">
        <GrowBar percent={140} tone="info" className="rounded-md">
          <span>Inside</span>
        </GrowBar>
      </MotionConfig>,
    )
    expect(clampedHtml).toContain("inset(0% 0.00% 0% 0% round var(--radius-md))")
    expect(clampedHtml).toContain("Inside")
  })

  it("tracks first-load page reveal keys", async () => {
    const key = "/test-reveal-page"
    expect(isPageRevealed(key)).toBe(false)
    expect(claimRevealOrder(key)).toBe(0)
    expect(claimRevealOrder(key)).toBe(1)

    const cancel = schedulePageRevealed(key)
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(isPageRevealed(key)).toBe(true)
    cancel()
  })

  it("renders Reveal, SwapView, MotionList, Pressable, and TravelHighlight cleanly", () => {
    const listItems = Array.from({ length: 50 }, (_, index) => ({
      id: `item-${index}`,
      label: `Row ${index}`,
    }))

    const html = renderInRouter(
      <Reveal index={0}>
        <SwapView viewKey="a" direction={1}>
          <Pressable>
            <MotionList
              as="ul"
              items={listItems}
              itemKey={(item) => item.id}
              render={(item) => <span>{item.label}</span>}
            />
          </Pressable>
          <TravelHighlight id="hl" />
        </SwapView>
      </Reveal>,
    )

    expect(html).toContain("<ul")
    expect(html).toContain("<li")
    expect(html).toContain("Row 49")
  })

  it("applies view-transition-name in SharedElement only when active and motion is allowed", () => {
    const activeHtml = renderToStaticMarkup(
      <SharedElement name="student-name" active={true}>
        <span>Alice</span>
      </SharedElement>,
    )
    expect(activeHtml).toContain("view-transition-name:student-name")

    const inactiveHtml = renderToStaticMarkup(
      <SharedElement name="student-name" active={false}>
        <span>Alice</span>
      </SharedElement>,
    )
    expect(inactiveHtml).not.toContain("view-transition-name")

    const reducedHtml = renderToStaticMarkup(
      <MotionConfig reducedMotion="always">
        <SharedElement name="student-name" active={true}>
          <span>Alice</span>
        </SharedElement>
      </MotionConfig>,
    )
    expect(reducedHtml).not.toContain("view-transition-name")
  })

  it("returns false from useOpenTransition when idle or outside RouterProvider", () => {
    function Probe({ to }: { to: string }) {
      const opening = useOpenTransition(to)
      return <span>{opening ? "open" : "idle"}</span>
    }

    expect(renderToStaticMarkup(<Probe to="/students/s1" />)).toContain("idle")
    expect(renderInRouter(<Probe to="/students/s1" />, "/students")).toContain("idle")
  })
})

describe("motion integration in shared components", () => {
  it("renders KpiCard numbers via AnimatedNumber and wraps SectionCard in Reveal", () => {
    const html = renderInRouter(
      <SectionCard title="Summary">
        <KpiCard label="Students" value={44} total={50} />
      </SectionCard>,
    )
    expect(html).toContain("Summary")
    expect(html).toContain(">44<")
    expect(html).toContain("tabular-nums")
  })

  it("renders ProgressRow and TargetRow with GrowBar progressbar semantics", () => {
    const html = renderToStaticMarkup(
      <div>
        <ProgressRow label="Coverage" value={80} />
        <TargetRow label="Score" value={76} target={75} display="76 / 75" met={true} />
      </div>,
    )
    expect(html).toContain('role="progressbar"')
    expect(html).toContain('aria-valuenow="80"')
    expect(html).toContain('aria-valuenow="76"')
    expect(html).toContain("bg-success")
  })

  it("renders DataTable cleanly at both <= 80 rows and > 80 rows", () => {
    interface Row {
      id: string
      score: number
    }
    const columns: DataColumn<Row>[] = [
      { key: "id", header: "ID", cell: (r) => r.id, sortValue: (r) => r.id },
      { key: "score", header: "Score", align: "right", cell: (r) => r.score, sortValue: (r) => r.score },
    ]
    const small = Array.from({ length: 5 }, (_, i) => ({ id: `r${i}`, score: 80 + i }))
    const large = Array.from({ length: 85 }, (_, i) => ({ id: `r${i}`, score: i }))

    const smallHtml = renderToStaticMarkup(<DataTable columns={columns} rows={small} rowKey={(r) => r.id} />)
    const largeHtml = renderToStaticMarkup(<DataTable columns={columns} rows={large} rowKey={(r) => r.id} />)
    expect(smallHtml).toContain('aria-sort="none"')
    expect(smallHtml).toContain("r4")
    expect(largeHtml).toContain("r84")
  })

  it("renders Disclosure, ItemList, SegmentedControl, TabView, OptionMenu, and router links", () => {
    const html = renderInRouter(
      <div>
        <Disclosure title="Details" defaultOpen>
          <span>Hidden detail</span>
        </Disclosure>
        <ItemList>
          <ItemRow key="1" title={<StudentLink student={{ id: "s1", name: "Alice" }} />} />
        </ItemList>
        <SegmentedControl
          label="Choice"
          options={[
            { value: "a", label: "Alpha" },
            { value: "b", label: "Beta" },
          ]}
          value="a"
          onChange={() => {}}
        />
        <TabView
          label="Tabs"
          tabs={[
            { value: "one", label: "One" },
            { value: "two", label: "Two" },
          ]}
          value="one"
          onChange={() => {}}
        >
          <span>Tab panel</span>
        </TabView>
        <OptionMenu
          label="Pick"
          options={[
            { value: "x", label: "First" },
            { value: "y", label: "Second" },
          ]}
          value="x"
          onChange={() => {}}
        />
        <TeamLink code="T01" />
        <TextLink to="/overview">Overview</TextLink>
        <TonePill tone="info" to="/issues">
          Issues
        </TonePill>
      </div>,
    )

    expect(html).toContain("Hidden detail")
    expect(html).toContain("Alice")
    expect(html).toContain('role="group"')
    expect(html).toContain('aria-pressed="true"')
    expect(html).toContain('role="tablist"')
    expect(html).toContain("Tab panel")
    expect(html).toContain('aria-haspopup="listbox"')
    expect(html).toContain("T01")
    expect(html).toContain("Issues")
  })

  it("skips initial offsets in MotionList when reducedMotion is enabled", () => {
    const html = renderToStaticMarkup(
      <MotionConfig reducedMotion="always">
        <MotionList
          items={[{ id: "a", name: "Alpha" }]}
          itemKey={(item) => item.id}
          render={(item) => <span>{item.name}</span>}
        />
      </MotionConfig>,
    )
    expect(html).not.toContain("opacity:0.001")
    expect(html).toContain("Alpha")
  })
})
