import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CarouselFigure } from '../content/papers'
import StripToggle from './StripToggle'
import Zoomable from './Zoomable'
import { overPictures, prefersReducedMotion, useMarquee } from './useMarquee'
import './../styling/components/HeroShowcase.css'

/* A project page's carousel: the landing page's scrolling strip, edge to edge,
   that the reader can also steer (Kian, Dec 2026). It replaced
   FigureCarousel, which showed one slide at a time in the text column.

   With the pointer on the row of pictures the strip stops, and the wheel moves it along or
   back instead of scrolling the page. That could trap someone who is only
   reading down the page, so:
   - a wheel gesture belongs to whatever it started on. A strip that slides
     under a still pointer mid-scroll doesn't grab it. It takes the wheel once
     the pointer moves in it, or after a real pause;
   - after one full loop in a direction, every picture has been past and the
     wheel goes back to the page.

   Also: the arrows, a sideways trackpad swipe, a finger drag on touch, and a
   click on any picture to enlarge it (Zoomable). */
const GESTURE_GAP_MS = 180
const PAUSE_MS = 600
// A wheel notch is ~100px and a picture ~900: 1:1 felt like cranking.
const WHEEL_GAIN = 1.5

function Chevron({ dir }: { dir: 'prev' | 'next' }) {
  return (
    <svg width="1rem" height="1rem" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d={dir === 'prev' ? 'M10 3L5 8L10 13' : 'M6 3L11 8L6 13'}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function FigureStrip({ figures, plain }: { figures: CarouselFigure[]; plain?: boolean }) {
  const n = figures.length
  const viewportRef = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(prefersReducedMotion)
  const [zoomed, setZoomed] = useState(false)
  const [inView, setInView] = useState(false)
  const { trackRef, period, shift, target, copies, stripStyle } = useMarquee({
    running: !paused && !zoomed && inView,
    items: figures,
    viewportRef,
  })

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Native listeners: the wheel one must be able to preventDefault, and React
  // would also deliver the enlarged picture's events here through its portal.
  useEffect(() => {
    const el = viewportRef.current
    if (!el) return

    let lastWheel = -Infinity
    let mine = false
    let armed = false
    let seen = { x: -1, y: -1 }
    let travelled = 0

    // Runs before `onWheel`, wherever on the page the wheel turned.
    const onAnyWheel = (e: WheelEvent) => {
      const gap = e.timeStamp - lastWheel
      lastWheel = e.timeStamp
      if (gap > GESTURE_GAP_MS) {
        mine =
          el.contains(e.target as Node) &&
          overPictures(el, e.clientY) &&
          (armed || gap > PAUSE_MS)
      }
      if (!mine) armed = false
    }

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || !overPictures(el, e.clientY)) return
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientWidth : 1
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault()
        shift(e.deltaX * unit)
        return
      }
      if (!mine) return
      const d = e.deltaY * unit * WHEEL_GAIN
      if (Math.abs(travelled + d) > period.current) {
        mine = false
        return
      }
      travelled += d
      e.preventDefault()
      shift(d)
    }

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      seen = { x: e.clientX, y: e.clientY }
    }
    const onLeave = () => {
      armed = false
      travelled = 0
    }
    const onMove = (e: PointerEvent) => {
      if (!overPictures(el, e.clientY)) {
        onLeave()
        return
      }
      // Browsers send a move after a scroll even if the pointer is still.
      if (e.clientX !== seen.x || e.clientY !== seen.y) armed = true
      seen = { x: e.clientX, y: e.clientY }
    }
    window.addEventListener('wheel', onAnyWheel, { capture: true, passive: true })
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointerleave', onLeave)
    el.addEventListener('pointermove', onMove)
    return () => {
      window.removeEventListener('wheel', onAnyWheel, { capture: true })
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('pointermove', onMove)
    }
  }, [shift, period])

  // Glide until picture `pick(starts, at)` sits at the left edge.
  const glideTo = useCallback(
    (pick: (starts: number[], at: number) => number) => {
      const w = period.current
      const track = trackRef.current
      if (!w || !track) return
      const at = ((target() % w) + w) % w
      const starts = Array.from({ length: n }, (_, i) => (track.children[i] as HTMLElement).offsetLeft)
      shift(pick(starts, at) - at)
    },
    [n, period, shift, target, trackRef]
  )

  // Steering it by the arrows also stops it: it shouldn't drift off the
  // picture just asked for.
  const step = (dir: 1 | -1) => {
    setPaused(true)
    glideTo((starts, at) =>
      dir === 1
        ? starts.find((s) => s > at + 4) ?? period.current
        : [...starts].reverse().find((s) => s < at - 4) ?? starts[n - 1] - period.current
    )
  }

  const slides = useMemo(() => figures.map((f) => ({ src: f.src, alt: f.label ?? '' })), [figures])

  return (
    <div
      className={`figure-strip${plain ? '' : ' figure-strip-plate'}`}
      role="group"
      aria-roledescription="carousel"
      aria-label="Figures"
    >
      <div className="read-wrap figure-strip-bar">
        <StripToggle paused={paused} onToggle={() => setPaused((p) => !p)} />
        <div className="figure-strip-arrows">
          <button type="button" className="figure-strip-arrow" onClick={() => step(-1)} aria-label="Previous figure">
            <Chevron dir="prev" />
          </button>
          <button type="button" className="figure-strip-arrow" onClick={() => step(1)} aria-label="Next figure">
            <Chevron dir="next" />
          </button>
        </div>
      </div>
      <div ref={viewportRef} style={stripStyle} className="strip-viewport figure-strip-viewport">
        <Zoomable
          slides={slides}
          onOpen={() => setZoomed(true)}
          onClose={(i) => {
            setZoomed(false)
            // Land on the last picture viewed.
            glideTo((starts) => starts[i])
          }}
        >
          <div ref={trackRef} className="strip-track">
            {Array.from({ length: copies }, (_, c) =>
              figures.map((f, i) => (
                <figure key={`${c}-${f.src}`} className="strip-item" aria-hidden={c > 0 || undefined}>
                  <span
                    className="strip-media"
                    style={{ aspectRatio: `${f.width ?? 16} / ${f.height ?? 9}` }}
                  >
                    <img
                      src={f.src}
                      alt={c > 0 ? '' : f.label ?? ''}
                      width={f.width}
                      height={f.height}
                      data-zoom-index={i}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="strip-img"
                    />
                  </span>
                  {f.label ? <figcaption className="strip-caption">{f.label}</figcaption> : null}
                </figure>
              ))
            )}
          </div>
        </Zoomable>
      </div>
    </div>
  )
}

export default FigureStrip
