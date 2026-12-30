import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './../styling/components/HeroShowcase.css'

/* The home hero: two continuously scrolling strips with a band of text between
   them, after the claude.com case study on Design Breakthrough Crew's site
   (Kian's reference, Dec 2026). Strip one is the academic work, strip two the
   software. It replaced the two-slide puzzle collage.

   Pace was measured off Kian's screen recording of the reference: 90 device px
   a second on a 2x display, so 45 CSS px a second, steady, and it stops dead
   (no ease) while the pointer is over the strip. */
const SPEED_PX_PER_S = 45

interface StripItem {
  to: string
  label: string
  caption: string
  src: string
  alt: string
  width: number
  height: number
}

const RESEARCH: StripItem[] = [
  {
    to: '/projects/cs-capstone',
    label: 'Shipment Quoting Microservice',
    caption: 'A caching layer in front of carrier quote APIs. Cut quoting latency 64.4%, a 2.8x speedup over live calls.',
    src: '/images/projects/shipment-quoting.e5c3c61c.webp',
    alt: 'Hand-lettered 2.8x faster in warm white on black, over SHIPPING QUOTES FOR REVOLUTION PARTS in spaced capitals',
    width: 2000,
    height: 1200,
  },
  {
    to: '/projects/thesis',
    label: 'Barrett Honors Thesis',
    caption: 'How the public read the 2018\u20132020 trade war, from a survey and NLP over the open-ended answers.',
    src: '/images/projects/thesis-survey.65e848f6.webp',
    alt: 'Barrett Honors Thesis trade policy survey headline findings',
    width: 1600,
    height: 900,
  },
  {
    to: '/projects/basic-income',
    label: 'Universal Basic Income vs. Targeted Welfare',
    caption: 'Five recent studies on whether a basic income is affordable, and what the choice of funding does to growth.',
    src: '/images/projects/basic-income.f93cb12c.webp',
    alt: 'Collage illustration on cobalt blue for Universal Basic Income vs. Targeted Welfare',
    width: 700,
    height: 525,
  },
  {
    to: '/projects/cs-capstone',
    label: 'Shipment Quoting Microservice',
    caption: 'The Create Shipment workflow, validated and ready to generate live carrier quotes.',
    src: '/images/cs-capstone/create-shipment-filled.afbe2f7b.webp',
    alt: 'The Create Shipment form filled in and validated, ready to request carrier quotes',
    width: 1986,
    height: 1146,
  },
  {
    to: '/projects/thesis',
    label: 'Barrett Honors Thesis',
    caption: 'Economic literacy, broken down by economics coursework background.',
    src: '/images/thesis/perception-gap.d9824d9b.webp',
    alt: 'Barrett Honors Thesis economic literacy breakdown by economics background',
    width: 1400,
    height: 880,
  },
  {
    to: '/projects/cs-capstone',
    label: 'Shipment Quoting Microservice',
    caption: 'The caching flow, from the capstone poster.',
    src: '/images/cs-capstone/cache-flow.8d8f4af1.webp',
    alt: 'Diagram of the quote cache flow from the capstone poster',
    width: 1589,
    height: 825,
  },
  {
    to: '/projects/thesis',
    label: 'Barrett Honors Thesis',
    caption: 'NLP classification of what drove the open-ended trade policy answers.',
    src: '/images/thesis/nlp-drivers.3333f91d.webp',
    alt: 'NLP classification of open-ended trade policy opinion drivers',
    width: 1400,
    height: 880,
  },
  {
    to: '/projects/thesis',
    label: 'Barrett Honors Thesis',
    caption: 'Perceived everyday costs, trade attitudes, deficit views and tariff effectiveness.',
    src: '/images/thesis/attitudes-cost.085f9ef7.webp',
    alt: 'Survey results on perceived costs, trade attitudes, deficit views and tariff effectiveness',
    width: 1400,
    height: 880,
  },
]

const SOFTWARE: StripItem[] = [
  {
    to: '/projects/rerack',
    label: 'Rerack',
    caption: 'A workout tracker for iPhone and Apple Watch. The landing page.',
    src: '/images/rerack/landing.dd11ddad.webp',
    alt: 'The Rerack landing page beside an iPhone showing the app\u2019s home screen',
    width: 2000,
    height: 1136,
  },
  {
    to: '/projects/material-boxes',
    label: 'Material Boxes',
    caption: 'A client-side Fabric mod that color-codes chests by what a build still needs.',
    src: '/images/material-boxes/hero-chest.193523c6.webp',
    alt: 'Material Boxes large-chest screen with slots tinted green, yellow and red by progress',
    width: 1364,
    height: 760,
  },
  {
    to: '/projects/rental-prices',
    label: 'Santa Cruz Rental Price Model',
    caption: 'Pricing a one-bedroom on Pennsylvania Ave: the estimate, its 80% range and the block\u2019s listing history.',
    src: '/images/projects/rental-prices.d71e0bb0.webp',
    alt: 'Santa Cruz Rental Price Model street map beside a $2,574/mo one-bedroom estimate',
    width: 2000,
    height: 1147,
  },
  {
    to: '/projects/rerack',
    label: 'Rerack',
    caption: 'Home shows the week so far and the next workout; Programs offers routines to start from.',
    src: '/images/rerack/home-programs.ee9fcabf.webp',
    alt: 'Two iPhone screens from Rerack: the home screen and the programs list',
    width: 2100,
    height: 1650,
  },
  {
    to: '/projects/material-boxes',
    label: 'Material Boxes',
    caption: 'The mod\u2019s page on CurseForge.',
    src: '/images/material-boxes/curseforge.830e566b.webp',
    alt: 'The CurseForge listing for Material Boxes',
    width: 2000,
    height: 1197,
  },
  {
    to: '/projects/rerack',
    label: 'Rerack',
    caption: 'The r mark.',
    src: '/images/rerack/mark-grid-red.d1c4322c.webp',
    alt: 'The Rerack r mark repeated faintly across a red field, one mark in black at the centre',
    width: 1920,
    height: 1080,
  },
  {
    to: '/projects/rental-prices',
    label: 'Santa Cruz Rental Price Model',
    caption: 'The street-block map, one pin per block with listed studios or one-bedrooms.',
    src: '/images/rental-prices/map-overview.a9349f05.webp',
    alt: 'Santa Cruz Rental Price Model street-block map of Santa Cruz with green block pins',
    width: 2000,
    height: 1139,
  },
  {
    to: '/projects/rerack',
    label: 'Rerack',
    caption: 'Logging a set with the rest timer running, and the summary when the workout is done.',
    src: '/images/rerack/live-summary.3e2c7673.webp',
    alt: 'Two iPhone screens from Rerack: a live set log and a workout summary',
    width: 2100,
    height: 1650,
  },
  {
    to: '/projects/rental-prices',
    label: 'Santa Cruz Rental Price Model',
    caption: 'The estimate readout, from monthly rent to the inputs that moved it.',
    src: '/images/rental-prices/estimate-panel.33c7014a.webp',
    alt: 'Santa Cruz Rental Price Model estimate of $2,591/mo for a one-bedroom on Pennsylvania Ave',
    width: 822,
    height: 1638,
  },
  {
    to: '/projects/rerack',
    label: 'Rerack',
    caption: 'Progress charts, a live set log, programs and a workout summary.',
    src: '/images/rerack/cards-tilted.ccd1f8eb.webp',
    alt: 'Rerack cards laid out at an angle: progress charts, a live set log, programs and a workout summary',
    width: 1920,
    height: 1080,
  },
]

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function PauseGlyph() {
  return (
    <svg width="8" height="9" viewBox="0 0 8 9" aria-hidden="true">
      <rect x="0.5" y="0.5" width="2" height="8" fill="currentColor" />
      <rect x="5.5" y="0.5" width="2" height="8" fill="currentColor" />
    </svg>
  )
}

function PlayGlyph() {
  return (
    <svg width="8" height="9" viewBox="0 0 8 9" aria-hidden="true">
      <path d="M1 0.5L7.5 4.5L1 8.5Z" fill="currentColor" />
    </svg>
  )
}

/* One strip. The items are rendered twice and the track slides left by one
   set's width before wrapping, so the loop has no seam. Each item carries its
   own trailing gap (margin, not flex gap) so the two halves are exactly equal.

   It moves only while it is on screen, not hovered, not focused within, and
   not paused. Reduced motion starts it paused; Play still works. */
function Strip({ items, label, eager }: { items: StripItem[]; label: string; eager?: boolean }) {
  const [paused, setPaused] = useState(prefersReducedMotion)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [inView, setInView] = useState(true)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const offset = useRef(0)
  const setWidth = useRef(0)

  // The width of one set, remeasured whenever the track resizes (the strip's
  // height is viewport-relative, so a resize changes every item's width).
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const measure = () => {
      setWidth.current = track.scrollWidth / 2
      if (setWidth.current > 0) offset.current %= setWidth.current
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(track)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const el = viewportRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const running = !paused && !hovered && !focused && inView

  useEffect(() => {
    if (!running) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      // Clamped so a backgrounded tab doesn't jump on return.
      const dt = Math.min(now - last, 64) / 1000
      last = now
      const w = setWidth.current
      if (w > 0) {
        offset.current = (offset.current + SPEED_PX_PER_S * dt) % w
        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(${-offset.current}px, 0, 0)`
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [running])

  const renderItem = (item: StripItem, i: number, clone: boolean) => (
    <Link
      key={`${clone ? 'b' : 'a'}-${i}`}
      to={item.to}
      className="strip-item"
      tabIndex={clone ? -1 : undefined}
      aria-hidden={clone || undefined}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <span className="strip-media" style={{ aspectRatio: `${item.width} / ${item.height}` }}>
        <img
          src={item.src}
          alt={clone ? '' : item.alt}
          width={item.width}
          height={item.height}
          loading={eager && i < 3 && !clone ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          className="strip-img"
        />
      </span>
      <span className="strip-caption">
        <span className="strip-caption-label">{item.label}.</span> {item.caption}
      </span>
    </Link>
  )

  return (
    <div className="strip" role="region" aria-label={label}>
      <div className="site-container">
        <button
          type="button"
          className="strip-toggle"
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? <PlayGlyph /> : <PauseGlyph />}
          <span>{paused ? 'Play carousel' : 'Pause carousel'}</span>
        </button>
      </div>
      <div
        ref={viewportRef}
        className="strip-viewport"
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') setHovered(true)
        }}
        onPointerLeave={() => setHovered(false)}
      >
        <div ref={trackRef} className="strip-track">
          {items.map((item, i) => renderItem(item, i, false))}
          {items.map((item, i) => renderItem(item, i, true))}
        </div>
      </div>
    </div>
  )
}

function HeroShowcase() {
  return (
    <section className="hero-showcase" aria-label="Featured work">
      <Strip items={RESEARCH} label="Research and coursework" eager />

      <div className="site-container">
        <div className="hero-note">
          <div className="hero-note-head">
            <h2 className="hero-note-title">Kian Javaheri &mdash; software, research and economics</h2>
            <div className="hero-note-tags">
              <span className="hero-note-tag">Computer Science</span>
              <span className="hero-note-tag">Economics</span>
            </div>
          </div>
          <p className="hero-note-col">
            Above, the academic work: a CS capstone that put a caching layer in front of carrier
            quote APIs, a Barrett honors thesis on how the public read the 2018&ndash;2020 trade
            war, and an economics capstone weighing basic income against targeted welfare.
          </p>
          <p className="hero-note-col">
            Below, the apps: Rerack, a workout tracker for iPhone and Apple Watch; Material Boxes,
            a Minecraft mod; and a rent model for Santa Cruz and Monterey counties that runs
            entirely in the browser.
          </p>
          <p className="hero-note-col hero-note-col-muted">
            B.S. Computer Science and B.S. Economics from Arizona State University and Barrett,
            The Honors College. Joining Veeva Systems as an Associate Software Engineer in
            February 2027.
          </p>
        </div>
      </div>

      <Strip items={SOFTWARE} label="Software and apps" />
    </section>
  )
}

export default HeroShowcase
