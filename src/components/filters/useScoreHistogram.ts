import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { animate, useMotionValue, useReducedMotionConfig, useTransform } from "motion/react"
import { SPRING } from "@/lib/motion"
import {
  clampRange,
  decimalsOf,
  HISTOGRAM_BIN_SNAP_PX,
  physicalSpring,
  projectVelocity,
  rubberBand,
  type DragState,
} from "./histogramUtils"

const thumbSpring = physicalSpring(SPRING.snappy)

export interface UseScoreHistogramOptions {
  min: number
  max: number
  step: number
  bins: number
  value: [number, number]
  onValueChange: (value: [number, number]) => void
  disabled: boolean
}

export function useScoreHistogram({
  min,
  max,
  step,
  bins,
  value,
  onValueChange,
  disabled,
}: UseScoreHistogramOptions) {
  const reduced = Boolean(useReducedMotionConfig())
  const span = max - min || 1
  const decimals = Math.max(decimalsOf(step), decimalsOf(min))
  const binSpan = span / bins

  const pct = (input: number) => ((input - min) / span) * 100
  const valueAt = (percent: number) => min + (percent / 100) * span
  const snap = (input: number) => Number((min + Math.round((input - min) / step) * step).toFixed(decimals))
  const lowOf = (index: number, current: [number, number]) => (index === 1 ? current[0] : min)
  const highOf = (index: number, current: [number, number]) => (index === 0 ? current[1] : max)
  const settle = (index: number, input: number, current: [number, number]) =>
    clampRange(snap(clampRange(input, min, max)), lowOf(index, current), highOf(index, current))

  const trackRef = useRef<HTMLDivElement>(null)
  const thumbsRef = useRef<HTMLDivElement>(null)
  const latest = useRef(value)
  const goal = useRef(value.map(pct))
  const drag = useRef<DragState | null>(null)
  const [dragging, setDragging] = useState<number | null>(null)
  const [lastActive, setLastActive] = useState(1)

  const pos0 = useMotionValue(pct(value[0]))
  const pos1 = useMotionValue(pct(value[1]))
  const lag0 = useMotionValue(0)
  const lag1 = useMotionValue(0)
  const shown0 = useTransform(() => pos0.get() + lag0.get())
  const shown1 = useTransform(() => pos1.get() + lag1.get())
  const clipPath = useTransform(
    () =>
      `inset(0 ${(100 - clampRange(shown1.get(), 0, 100)).toFixed(3)}% 0 ${clampRange(shown0.get(), 0, 100).toFixed(3)}%)`,
  )
  const thumbs = [
    { pos: pos0, lag: lag0, shown: shown0 },
    { pos: pos1, lag: lag1, shown: shown1 },
  ]

  function commit(index: number, next: number) {
    const current = latest.current
    if (current[index] === next) return
    const updated: [number, number] = index === 0 ? [next, current[1]] : [current[0], next]
    latest.current = updated
    onValueChange(updated)
  }

  useLayoutEffect(() => {
    latest.current = value
    value.forEach((item, index) => {
      const target = pct(item)
      const thumb = thumbs[index]
      if (!thumb || drag.current?.index === index || goal.current[index] === target) return
      goal.current[index] = target
      const from = thumb.pos.get() + thumb.lag.get()
      thumb.lag.jump(0)
      thumb.pos.jump(from)
      if (reduced) thumb.pos.jump(target)
      else animate(thumb.pos, target, thumbSpring)
    })
  })

  const trackWidth = () => trackRef.current?.getBoundingClientRect().width || 1
  const nearest = (at: number, current: [number, number]) => {
    const low = Math.abs(at - pct(current[0]))
    const high = Math.abs(at - pct(current[1]))
    return low === high ? (at < pct(current[0]) ? 0 : 1) : low < high ? 0 : 1
  }
  const focusThumb = (index: number) =>
    thumbsRef.current?.querySelector<HTMLElement>(`[data-index="${index}"]`)?.focus({ preventScroll: true })

  function follow(state: DragState, at: number, time: number, press = false) {
    const index = state.index
    if (index === null) return
    const thumb = thumbs[index]
    const current = latest.current
    const width = trackWidth()
    const raw = at - state.grab
    const edge = clampRange(raw, pct(lowOf(index, current)), pct(highOf(index, current)))
    const placed = reduced ? edge : edge + (rubberBand(((raw - edge) / 100) * width) / width) * 100
    if (press && !reduced) {
      const from = thumb.pos.get()
      thumb.pos.jump(placed)
      thumb.lag.jump(from - placed)
      animate(thumb.lag, 0, thumbSpring)
    } else {
      thumb.pos.set(placed)
    }
    state.raw = raw
    state.samples.push({ t: time, p: placed })
    if (state.samples.length > 6) state.samples.shift()
    commit(index, settle(index, valueAt(raw), current))
  }

  function begin(state: DragState, index: number, at: number, press: boolean) {
    const thumb = thumbs[index]
    const from = thumb.pos.get() + thumb.lag.get()
    state.index = index
    state.grab = press ? 0 : at - from
    thumb.lag.jump(0)
    thumb.pos.jump(from)
    setDragging(index)
    setLastActive(index)
    focusThumb(index)
    if (press) follow(state, at, 0, true)
    state.samples = [{ t: 0, p: thumb.pos.get() }]
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (disabled || event.button !== 0 || !event.isPrimary) return
    const rect = trackRef.current?.getBoundingClientRect()
    if (!rect) return
    const at = ((event.clientX - rect.left) / (rect.width || 1)) * 100
    const grabbed = (event.target as HTMLElement).closest<HTMLElement>("[data-thumb]")
    const current = latest.current
    event.currentTarget.setPointerCapture(event.pointerId)
    const state: DragState = {
      pointer: event.pointerId,
      index: null,
      grab: 0,
      x: event.clientX,
      raw: at,
      samples: [],
    }
    drag.current = state
    if (grabbed && current[1] - current[0] <= step) {
      focusThumb(Number(grabbed.dataset.index))
      return
    }
    begin(state, grabbed ? Number(grabbed.dataset.index) : nearest(at, current), at, !grabbed)
    state.samples = [{ t: event.timeStamp, p: thumbs[state.index ?? 0].pos.get() }]
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current
    if (!state || state.pointer !== event.pointerId) return
    const rect = trackRef.current?.getBoundingClientRect()
    if (!rect) return
    const at = ((event.clientX - rect.left) / (rect.width || 1)) * 100
    if (state.index === null) {
      const dx = event.clientX - state.x
      if (Math.abs(dx) < 2) return
      begin(state, dx < 0 ? 0 : 1, at - (dx / (rect.width || 1)) * 100, false)
      state.samples = [{ t: event.timeStamp, p: thumbs[state.index ?? 0].pos.get() }]
    }
    follow(state, at, event.timeStamp)
  }

  function onPointerEnd(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current
    if (!state || state.pointer !== event.pointerId) return
    drag.current = null
    const index = state.index
    if (index === null) return
    const thumb = thumbs[index]
    const current = latest.current
    const width = trackWidth()
    const samples = state.samples
    const first = samples[0]
    const last = samples[samples.length - 1]
    const elapsed = last && first ? (last.t - first.t) / 1000 : 0
    const velocity =
      (elapsed > 0.008 && event.timeStamp - last.t < 60 ? (last.p - first.p) / elapsed : 0) +
      thumb.lag.getVelocity()
    const binPct = 100 / bins
    const landing = clampRange(
      state.raw + (event.type === "pointerup" ? clampRange(projectVelocity(velocity), -binPct, binPct) : 0),
      0,
      100,
    )
    let target = valueAt(landing)
    const edgeValue = min + Math.round((target - min) / binSpan) * binSpan
    if ((Math.abs(pct(edgeValue) - landing) / 100) * width <= HISTOGRAM_BIN_SNAP_PX) target = edgeValue
    const next = settle(index, target, current)
    const from = thumb.pos.get() + thumb.lag.get()
    const goalPct = pct(next)
    thumb.lag.jump(0)
    thumb.pos.jump(from)
    goal.current[index] = goalPct
    if (reduced) thumb.pos.jump(goalPct)
    else animate(thumb.pos, goalPct, { ...thumbSpring, velocity: 0 })
    commit(index, next)
    setDragging(null)
  }

  function onKeyDown(index: number, event: KeyboardEvent<HTMLDivElement>) {
    if (disabled) return
    const current = latest.current
    const now = current[index]
    const edgeFrom = (direction: number) => {
      const at = (now - min) / binSpan
      const next = direction > 0 ? Math.floor(at + 1e-6) + 1 : Math.ceil(at - 1e-6) - 1
      return min + next * binSpan
    }
    const moves: Record<string, number> = {
      ArrowRight: 1,
      ArrowUp: 1,
      ArrowLeft: -1,
      ArrowDown: -1,
      PageUp: 2,
      PageDown: -2,
    }
    let wanted: number
    if (event.key === "Home") wanted = lowOf(index, current)
    else if (event.key === "End") wanted = highOf(index, current)
    else if (event.key in moves) {
      const direction = Math.sign(moves[event.key])
      wanted =
        Math.abs(moves[event.key]) === 2 || event.shiftKey ? edgeFrom(direction) : now + direction * step
    } else return
    event.preventDefault()
    setLastActive(index)
    const next = settle(index, wanted, current)
    if (next !== now) commit(index, next)
  }

  return {
    reduced,
    trackRef,
    thumbsRef,
    clipPath,
    thumbs,
    dragging,
    lastActive,
    lowOf,
    highOf,
    onPointerDown,
    onPointerMove,
    onPointerEnd,
    onKeyDown,
  }
}
