import { rootScale } from '../util/rootScale'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'

/* The motion behind both scrolling strips: the landing page's (HeroShowcase)
   and the project pages' (FigureStrip).

   The track holds `copies` identical sets of items and slides left, wrapping
   after one set's width, so the loop has no seam. Each item must carry its own
   trailing gap (margin, not flex gap) so the sets are exactly equal.

   Pace was measured off Kian's screen recording of the reference: 90 device px
   a second on a 2x display, so 45 CSS px a second, steady, stopping dead (no
   ease) when `running` goes false. `shift` moves it by hand on top of that,
   with the page's own wheel glide. */
const SPEED_PX_PER_S = 45
const LERP_PER_FRAME = 0.1

interface MarqueeOptions {
  running: boolean
  items: { width?: number; height?: number }[]
  viewportRef: RefObject<HTMLDivElement>
}

// Is the pointer level with the pictures? The strip's box also holds the
// captions under them, and those neither stop it nor take the wheel (Kian,
// Dec 2026). The gaps between pictures do count.
export function overPictures(viewport: HTMLElement, clientY: number) {
  const row = viewport.querySelector('.strip-media')?.getBoundingClientRect()
  return Boolean(row && clientY >= row.top && clientY <= row.bottom)
}

export function useMarquee({ running, items, viewportRef }: MarqueeOptions) {
  const [copies, setCopies] = useState(2)
  const [hovered, setHovered] = useState(false)
  const playing = running && !hovered
  const stripStyle = {
    '--widest-ratio': Math.max(...items.map(({ width, height }) => width && height ? width / height : 16 / 9)),
  } as CSSProperties
  const trackRef = useRef<HTMLDivElement>(null)
  // One set's width. 0 until measured.
  const period = useRef(0)
  const pos = useRef(0)
  const speed = useRef(SPEED_PX_PER_S)
  // Distance still to glide from `shift`.
  const pending = useRef(0)
  const runningRef = useRef(playing)
  const raf = useRef(0)
  const last = useRef(0)

  const paint = useCallback(() => {
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${-pos.current}px, 0, 0)`
    }
  }, [])

  const add = useCallback(
    (d: number) => {
      const w = period.current
      if (w <= 0) return
      pos.current = (((pos.current + d) % w) + w) % w
      paint()
    },
    [paint]
  )

  const start = useCallback(() => {
    if (raf.current) return
    last.current = performance.now()
    const tick = (now: number) => {
      // Clamped so a backgrounded tab doesn't jump on return.
      const dt = Math.min(Math.max(now - last.current, 0), 64)
      last.current = now
      let d = runningRef.current ? (speed.current * dt) / 1000 : 0
      if (pending.current) {
        const k = 1 - Math.pow(1 - LERP_PER_FRAME, dt / (1000 / 60))
        const step = Math.abs(pending.current) < 0.5 ? pending.current : pending.current * k
        pending.current -= step
        d += step
      }
      if (d) add(d)
      raf.current = runningRef.current || pending.current ? requestAnimationFrame(tick) : 0
    }
    raf.current = requestAnimationFrame(tick)
  }, [add])

  useEffect(() => {
    runningRef.current = playing
    if (playing) start()
  }, [playing, start])

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current)
      raf.current = 0
    },
    []
  )

  // Fit enough copies to fill even a wide, shallow window. Measure the
  // actual gap between copies so fractional pixels don't accumulate.
  useLayoutEffect(() => {
    const track = trackRef.current
    const viewport = viewportRef.current
    if (!track || !viewport || !items.length) return
    const measure = () => {
      const width =
        track.children[items.length].getBoundingClientRect().left -
        track.children[0].getBoundingClientRect().left
      if (width <= 0) return
      if (period.current && period.current !== width) {
        const scale = width / period.current
        pos.current *= scale
        pending.current *= scale
      }
      period.current = width
      speed.current = SPEED_PX_PER_S * rootScale()
      paint()
      setCopies(Math.max(2, Math.ceil(viewport.clientWidth / width) + 1))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(track)
    ro.observe(viewport)
    return () => ro.disconnect()
  }, [items.length, paint, viewportRef])

  // Glide by `px`; positive moves on to later items.
  const shift = useCallback(
    (px: number) => {
      pending.current += px
      start()
    },
    [start]
  )

  // Where the strip will be once any glide has landed, unwrapped.
  const target = useCallback(() => pos.current + pending.current, [])

  // Share touch steering across links and zoomable figures. A swipe must
  // never activate the item underneath it. Vertical scrolling stays native.
  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    let touch: { x: number; t: number; velocity: number } | null = null
    let dragged = false
    const hover = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') setHovered(overPictures(el, e.clientY))
    }
    const leave = () => setHovered(false)
    const down = (e: PointerEvent) => {
      if (!e.isPrimary) return
      dragged = false
      if (e.pointerType === 'mouse') return
      pending.current = 0
      touch = { x: e.clientX, t: e.timeStamp, velocity: 0 }
      setHovered(true)
    }
    const move = (e: PointerEvent) => {
      hover(e)
      if (!touch || !e.isPrimary) return
      const dx = touch.x - e.clientX
      if (!dragged && Math.abs(dx) < 8) return
      dragged = true
      add(dx)
      touch = { x: e.clientX, t: e.timeStamp, velocity: dx / Math.max(1, e.timeStamp - touch.t) }
    }
    const end = (e: PointerEvent) => {
      if (!touch || !e.isPrimary) return
      if (e.type === 'pointerup' && e.timeStamp - touch.t < 80 && !prefersReducedMotion()) {
        shift(touch.velocity * 220)
      }
      touch = null
      setHovered(false)
    }
    const click = (e: MouseEvent) => {
      if (!dragged || !e.detail) return
      e.preventDefault()
      e.stopPropagation()
    }
    el.addEventListener('pointerenter', hover)
    el.addEventListener('pointerleave', leave)
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', end)
    el.addEventListener('pointercancel', end)
    el.addEventListener('click', click, true)
    return () => {
      el.removeEventListener('pointerenter', hover)
      el.removeEventListener('pointerleave', leave)
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', end)
      el.removeEventListener('pointercancel', end)
      el.removeEventListener('click', click, true)
    }
  }, [add, shift, viewportRef])

  return { trackRef, period, shift, target, copies, stripStyle }
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
