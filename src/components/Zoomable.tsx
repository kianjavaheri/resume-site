import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent, ReactNode, TouchEvent } from 'react'
import { createPortal } from 'react-dom'
import { useModalChrome } from './useModalChrome'
import './../styling/components/Zoomable.css'

// Click-to-enlarge for the paper pages' figures and the About gallery's
// photos. Hovering a picture shows the zoom-in cursor; a click opens it in a
// popup at about 75% of the screen (92% wide on a phone), over a blurred
// backdrop. Esc or a click outside the picture closes it; Kian had the X
// taken off (Dec 2026). It replaced a magnifying lens (Dec 2026) — see
// docs/paper-pages.md.
//
// A carousel passes its `slides`, and the popup gets arrows (and the arrow
// keys, and a swipe on touch) to step through them without closing. It keeps
// its OWN index while open and hands it back through `onClose`, so the
// carousel lands on the last slide viewed rather than moving behind the
// backdrop on every step.
//
// It wraps rather than replaces the <img>, so a figure, the carousel frame and
// the gallery share one implementation. The popup opens on the SAME file the
// page already loaded (`currentSrc`), so there is no second request, and it
// shows the whole picture — including the parts the About gallery's `cover`
// crop hides.

export interface ZoomSlide {
  src: string
  alt: string
}

interface Shown {
  i: number
  src: string
  alt: string
  ratio: number
}

// Solid only: the About gallery's faint tint is not a plate, and counting it
// as one put a white border round the photos.
const opaque = (c: string) => c !== 'transparent' && !/^rgba|\//.test(c)

function Chevron({ dir }: { dir: 'prev' | 'next' }) {
  // Tall and shallow, not the carousels' square glyph: with no button behind it
  // the mark has to carry its own size. Sized in Zoomable.css.
  return (
    <svg viewBox="0 0 20 60" fill="none" aria-hidden="true">
      <path
        d={dir === 'prev' ? 'M17 3L3 30L17 57' : 'M3 3L17 30L3 57'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

function Lightbox({
  first,
  plate,
  slides,
  onClose,
}: {
  first: Shown
  // The figure sat on a white plate (a chart, a diagram): keep it on one, or a
  // transparent PNG of black lines vanishes into the dark backdrop.
  plate: boolean
  slides?: ZoomSlide[]
  onClose: (i: number) => void
}) {
  const [shown, setShown] = useState(first)
  const shownRef = useRef(first)
  shownRef.current = shown
  const close = useCallback(() => onClose(shownRef.current.i), [onClose])
  useModalChrome(close)
  const dialogRef = useRef<HTMLDivElement>(null)
  const n = slides?.length ?? 0
  const latest = useRef(0)

  // Decoded BEFORE it is swapped in, ratio and all, so a step never shows the
  // new picture squashed into the old one's box or an empty frame. A newer
  // step supersedes an older one still decoding.
  const go = useCallback(
    async (d: number) => {
      if (!slides || n < 2) return
      const i = (shownRef.current.i + d + n) % n
      const ticket = ++latest.current
      const im = new Image()
      im.src = slides[i].src
      await im.decode().catch(() => {})
      if (ticket !== latest.current) return
      setShown({
        i,
        src: im.src,
        alt: slides[i].alt,
        ratio: im.naturalWidth && im.naturalHeight ? im.naturalWidth / im.naturalHeight : shownRef.current.ratio,
      })
    },
    [slides, n],
  )

  useEffect(() => {
    if (n < 2) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') void go(-1)
      else if (e.key === 'ArrowRight') void go(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, n])

  // Focus moves into the popup on open and back to where it was on close, so a
  // keyboard reader is neither stranded behind the backdrop nor dropped at the
  // top of the page.
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    dialogRef.current?.focus({ preventScroll: true, focusVisible: false } as FocusOptions)
    return () => prev?.focus?.({ preventScroll: true })
  }, [])

  // One finger only, so a pinch to zoom is never read as a swipe.
  const touch = useRef<{ x: number; y: number } | null>(null)
  const onTouchStart = (e: TouchEvent) => {
    touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null
  }
  const onTouchEnd = (e: TouchEvent) => {
    const t = touch.current
    touch.current = null
    if (!t || e.changedTouches.length !== 1) return
    const dx = e.changedTouches[0].clientX - t.x
    const dy = e.changedTouches[0].clientY - t.y
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) void go(dx < 0 ? 1 : -1)
  }

  const arrow = (dir: 'prev' | 'next') => (
    <button
      type="button"
      className={`lightbox-btn lightbox-${dir}`}
      onClick={() => void go(dir === 'prev' ? -1 : 1)}
      aria-label={dir === 'prev' ? 'Previous image' : 'Next image'}
    >
      <Chevron dir={dir} />
    </button>
  )

  return createPortal(
    <div
      ref={dialogRef}
      tabIndex={-1}
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={shown.alt || 'Image'}
      onClick={close}
    >
      <div
        className={`lightbox-pic${plate ? ' lightbox-pic-plate' : ''}`}
        style={{ '--lb-ratio': shown.ratio } as CSSProperties}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={n > 1 ? onTouchStart : undefined}
        onTouchEnd={n > 1 ? onTouchEnd : undefined}
      >
        <img src={shown.src} alt={shown.alt} />
        {/* For screen readers only, which have no backdrop to click. */}
        <button type="button" className="visually-hidden" onClick={close}>
          Close
        </button>
        {n > 1 ? (
          <>
            {arrow('prev')}
            {arrow('next')}
            <div className="lightbox-count" aria-live="polite">
              {shown.i + 1} / {n}
            </div>
          </>
        ) : null}
      </div>
    </div>,
    document.body,
  )
}

function Zoomable({
  children,
  className,
  style,
  slides,
  index = 0,
  onOpen,
  onClose,
}: {
  children: ReactNode
  className?: string
  style?: CSSProperties
  // A carousel's whole set, and which one is showing: the popup can then step
  // through them. Without it, the popup shows the one picture clicked.
  slides?: ZoomSlide[]
  index?: number
  // The About gallery passes `takeOver` here (opening a picture is the reader
  // taking charge, so autoplay stops for good); the strips hold still.
  onOpen?: () => void
  // Called with the slide the popup was on, so the carousel can follow.
  onClose?: (i: number) => void
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<{ first: Shown; plate: boolean } | null>(null)

  const close = useCallback(
    (i: number) => {
      setOpen(null)
      onClose?.(i)
    },
    [onClose],
  )

  const onClick = (e: MouseEvent) => {
    // Only the picture itself: the carousel's counter lives in the same frame.
    const img = e.target
    if (!(img instanceof HTMLImageElement) || !img.naturalWidth) return
    const root = rootRef.current
    onOpen?.()
    // A strip shows several slides at once, so each <img> says which it is.
    const own = img.dataset.zoomIndex
    setOpen({
      first: {
        i: own ? Number(own) : index,
        src: img.currentSrc || img.src,
        alt: img.alt,
        ratio: img.naturalWidth / img.naturalHeight,
      },
      // A lone figure carries its plate on the <img>; the carousel carries it
      // on the frame (this element).
      plate:
        opaque(getComputedStyle(img).backgroundColor) ||
        (!!root && opaque(getComputedStyle(root).backgroundColor)),
    })
  }

  return (
    <div
      ref={rootRef}
      className={`zoomable${className ? ` ${className}` : ''}`}
      style={style}
      onClick={onClick}
    >
      {children}
      {open && <Lightbox first={open.first} plate={open.plate} slides={slides} onClose={close} />}
    </div>
  )
}

export default Zoomable
