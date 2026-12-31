import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Tip from './Tip'
import { works } from '../content/projects'
import '../styling/components/ProjectNav.css'

/* PREV / NEXT ARROWS ON A READING PAGE.
 *
 * Two small chevrons pinned to the left and right edges of the viewport, so a
 * reader who has finished one project can reach the next one without going
 * back to the grid first. Each stays hidden until the mouse comes near its edge.
 *
 * THE ORDER IS `works`, NOT THE `papers` REGISTRY, and that is the whole point
 * of reading it from there: `works` is the order the Projects grid and the nav
 * dropdown already present, so "next" means the next card. Deriving a second
 * order here — or hard-coding one — would drift from the grid the moment a
 * project moved. It also means a project hidden from `works` is skipped for
 * free: wage-effects is commented out of that list, so these arrows step over
 * it exactly as the grid does, with no second place to remember.
 *
 * IT WRAPS. The last project's Next is the first one, and the first's Previous
 * is the last. The alternative is hiding an arrow at each end, which makes the
 * control appear and disappear as you move through the set — and both
 * carousels on this site already wrap, so this is the consistent call.
 *
 * THE SLIDE is the browser's View Transitions: it holds a picture of the old
 * page, the route changes underneath, and ProjectNav.css moves the two past
 * each other. Browsers without it, and reduced motion, just change page.
 * react-router's own `viewTransition` needs a data router, which this isn't.
 */

type Dir = 'prev' | 'next'
type ViewTransition = { finished: Promise<void> }
let current: ViewTransition | null = null

// How much of the screen's width, on each side, brings that side's caret up.
const EDGE = 0.1

// Keys mean something else inside these: typing, a chart's points, a wide
// table's sideways scroll.
const OWN_ARROWS =
  'input, textarea, select, [contenteditable], [role="dialog"], .paper-chart-svg, .paper-table-scroll'

type Props = {
  /* The slug of the page these sit on. Matched against each work's `to`, which
     is the single string the card already links to — so there is no second
     slug field to keep in step. */
  slug: string
}

function ProjectNav({ slug }: Props) {
  const navigate = useNavigate()
  const here = works.findIndex((w) => w.to === `/projects/${slug}`)
  const prev = works[(here - 1 + works.length) % works.length]
  const next = works[(here + 1) % works.length]
  // A page with no card, or a set of one, has nowhere to go.
  const active = here !== -1 && works.length > 1

  // Tells a running slide that the new page is on screen.
  const arrived = useRef<(() => void) | null>(null)
  useLayoutEffect(() => {
    arrived.current?.()
    arrived.current = null
  }, [slug])

  const go = useCallback(
    (dir: Dir) => {
      const to = (dir === 'prev' ? prev : next).to
      const start = (
        document as Document & {
          startViewTransition?: (update: () => Promise<void>) => ViewTransition
        }
      ).startViewTransition
      if (!start || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        navigate(to)
        return
      }
      const root = document.documentElement
      root.dataset.slide = dir
      const slide = start.call(
        document,
        () =>
          new Promise<void>((resolve) => {
            arrived.current = resolve
            // Never leave the page frozen if the route doesn't change.
            window.setTimeout(resolve, 600)
            navigate(to)
          })
      )
      current = slide
      const done = () => {
        // A second press replaces the first slide; only the last one tidies up.
        if (current === slide) delete root.dataset.slide
      }
      slide.finished.then(done, done)
    },
    [navigate, prev, next]
  )

  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      if (e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
      if (e.target instanceof Element && e.target.closest(OWN_ARROWS)) return
      // A picture or a PDF is open over the page.
      if (document.body.style.overflow === 'hidden') return
      e.preventDefault()
      go(e.key === 'ArrowLeft' ? 'prev' : 'next')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, go])

  // Each caret shows only while the mouse is in its side of the screen.
  const [side, setSide] = useState<Dir | null>(null)
  useEffect(() => {
    if (!active) return
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const x = e.clientX / window.innerWidth
      setSide(x <= EDGE ? 'prev' : x >= 1 - EDGE ? 'next' : null)
    }
    const onLeave = () => setSide(null)
    const root = document.documentElement
    window.addEventListener('pointermove', onMove, { passive: true })
    root.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', onLeave)
    }
  }, [active])

  if (!active) return null

  // A plain click slides. Cmd-click and the rest stay the browser's.
  const onClick = (dir: Dir) => (e: MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    go(dir)
  }

  /* `navLabel` is the SHORT name, the one the nav dropdown uses, falling back
     to the full title. These are icon-only controls, so the label is the
     link's only accessible name, and the tooltip — the same contract
     the Projects cards' icon links and the About contact chips use. The card
     titles run to 71 characters, which is not a tooltip. */
  const nameOf = (w: (typeof works)[number]) => w.navLabel ?? w.title

  return (
    <>
      <Link
        to={prev.to}
        className={`project-nav project-nav-prev${side === 'prev' ? ' project-nav-shown' : ''}`}
        onClick={onClick('prev')}
        aria-label={`Previous project: ${nameOf(prev)}`}
        aria-keyshortcuts="ArrowLeft"
      >
        {/* Taller and more open than the carousels' chevron: it has no button
            around it. */}
        <svg width="0.625rem" height="1.5rem" viewBox="0 0 10 24" fill="none" aria-hidden="true">
          <path
            d="M8.5 2L2 12L8.5 22"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {/* U+2190 and U+2192 have no emoji form. */}
        <Tip keys="←">{nameOf(prev)}</Tip>
      </Link>
      <Link
        to={next.to}
        className={`project-nav project-nav-next${side === 'next' ? ' project-nav-shown' : ''}`}
        onClick={onClick('next')}
        aria-label={`Next project: ${nameOf(next)}`}
        aria-keyshortcuts="ArrowRight"
      >
        <svg width="0.625rem" height="1.5rem" viewBox="0 0 10 24" fill="none" aria-hidden="true">
          <path
            d="M1.5 2L8 12L1.5 22"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <Tip keys="→">{nameOf(next)}</Tip>
      </Link>
    </>
  )
}

export default ProjectNav
