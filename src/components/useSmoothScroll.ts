import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/* Weighted wheel scrolling, the "input latency" Kian noticed on the
   reference sites (Dec 2026). Those use Lenis; this is the same idea in ~90
   lines rather than a dependency (stack.md keeps the list short).

   A wheel event moves a TARGET; every frame the real scroll position closes
   a fixed fraction of the remaining distance (Lenis's default lerp, 0.1 per
   60fps frame, made frame-rate independent). So the page starts a beat late
   and coasts to a stop.

   It only takes over the plain vertical wheel on the window. It stands aside,
   and the browser scrolls natively, for:
   - reduced motion, and touch (touch never fires wheel);
   - ctrl/pinch zoom, and mostly-horizontal gestures;
   - any wheel over an element that can itself scroll that way (search
     results, the palette, the papers' contents list, a modal);
   - a locked page (useModalChrome sets body overflow hidden);
   - keyboard, scrollbar drags and scrollIntoView: a scroll it did not make
     cancels the glide, so the two never fight. */

const LERP_PER_FRAME = 0.1

// A trackpad keeps sending wheel events after the fingers lift. Those left over
// from the last page must not scroll the new one, so on a page change an
// unbroken run of them is ignored until it pauses, or for this long at most.
const RUN_GAP = 150
const LEFTOVER_MAX = 1200

function canScroll(el: Element | null, dy: number): boolean {
  while (el && el !== document.body && el !== document.documentElement) {
    if (el instanceof HTMLElement) {
      const oy = getComputedStyle(el).overflowY
      if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
        if (dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) {
          return true
        }
      }
    }
    el = el.parentElement
  }
  return false
}

export function useSmoothScroll() {
  const { pathname } = useLocation()
  const pageChanged = useRef<(() => void) | null>(null)
  useLayoutEffect(() => pageChanged.current?.(), [pathname])

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    let target = window.scrollY
    let current = window.scrollY
    let lastSet = -1
    let raf = 0
    let lastTime = 0
    let lastWheel = -Infinity
    let ignoreUntil = 0

    const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight

    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
      lastSet = -1
    }

    const frame = (now: number) => {
      // Something else moved the page (keyboard, scrollbar, scrollIntoView):
      // hand it over rather than dragging it back.
      if (lastSet >= 0 && Math.abs(window.scrollY - lastSet) > 2) {
        stop()
        return
      }
      const dt = Math.min(now - lastTime, 64)
      lastTime = now
      const k = 1 - Math.pow(1 - LERP_PER_FRAME, dt / (1000 / 60))
      current += (target - current) * k
      if (Math.abs(target - current) < 0.5) current = target
      window.scrollTo({ top: current, behavior: 'instant' as ScrollBehavior })
      lastSet = window.scrollY
      if (current === target) {
        stop()
        return
      }
      raf = requestAnimationFrame(frame)
    }

    pageChanged.current = () => {
      stop()
      ignoreUntil = performance.now() + LEFTOVER_MAX
    }

    const onWheel = (e: WheelEvent) => {
      const sameRun = e.timeStamp - lastWheel < RUN_GAP
      lastWheel = e.timeStamp
      // The page is also held still while one project slides over another.
      const sliding = Boolean(document.documentElement.dataset.slide)
      if (sliding || (sameRun && e.timeStamp < ignoreUntil)) {
        e.preventDefault()
        return
      }
      ignoreUntil = 0
      if (e.defaultPrevented || e.ctrlKey || e.metaKey) return
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      if (getComputedStyle(document.body).overflow === 'hidden') return
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1
      const dy = e.deltaY * unit
      if (canScroll(e.target as Element, dy)) return

      e.preventDefault()
      if (!raf) {
        current = window.scrollY
        target = current
        lastTime = performance.now()
      }
      target = Math.max(0, Math.min(maxScroll(), target + dy))
      if (!raf) raf = requestAnimationFrame(frame)
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      window.removeEventListener('wheel', onWheel)
      pageChanged.current = null
      stop()
    }
  }, [])
}
