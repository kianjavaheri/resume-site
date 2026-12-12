import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ArrowOut from './ArrowOut'
import './../styling/components/HeroShowcase.css'

const AUTOPLAY_MS = 7000

interface PuzzleTile {
  id: string
  to: string
  label: string
  src: string
  srcLight?: string
  alt: string
  col: string
  row: string
  fit?: 'cover' | 'contain'
  pos?: string
  plate?: boolean
  tileBg?: string
}

interface CollageSlide {
  id: string
  title: string
  subtitle: string
  tiles: PuzzleTile[]
}

/* Strictly 1–2 pictures per project across 2 balanced interlocking puzzle collages:
   - Rerack: 2 (crimson landing + Home/Programs phones)
   - Material Boxes: 2 (chest progress UI + CurseForge showcase)
   - Shipment Quoting Microservice: 2 (quoting UI + rate sequence diagram)
   - Barrett Honors Thesis: 2 (headline findings poster + knowledge breakdown)
   - Santa Cruz Rental Price Model: 1 (interactive map & rent panel)
   - Universal Basic Income: 1 (cobalt-blue collage illustration) */
const COLLAGE_SLIDES: CollageSlide[] = [
  {
    id: 'software-products',
    title: 'Software, Products & Systems',
    subtitle: 'Rerack, Revolution Parts Shipment Quoting Microservice, and Material Boxes.',
    tiles: [
      {
        id: 'rerack-landing',
        to: '/projects/rerack',
        label: 'Rerack',
        src: '/images/rerack/landing.03a24eec.webp',
        srcLight: '/images/rerack/landing-light.8ecce0fb.webp',
        alt: 'Rerack workout tracker landing page on a crimson backdrop',
        col: '1 / 8',
        row: '1 / 5',
        fit: 'cover',
        pos: 'center top',
      },
      {
        id: 'capstone-ui',
        to: '/projects/cs-capstone',
        label: 'Shipment Quoting Microservice',
        src: '/images/projects/shipment-quoting.d02f58bc.webp',
        alt: 'Revolution Parts Create Shipment interface with validated addresses, package details, carrier selection, and rate generation',
        col: '8 / 13',
        row: '1 / 4',
        fit: 'cover',
        pos: 'center top',
      },
      {
        id: 'mb-chest',
        to: '/projects/material-boxes',
        label: 'Material Boxes',
        src: '/images/material-boxes/nearly-complete.10e38921.webp',
        alt: 'Material Boxes Minecraft mod chest with color-coded build progress slots',
        col: '1 / 5',
        row: '5 / 7',
        fit: 'cover',
      },
      {
        id: 'mb-curseforge',
        to: '/projects/material-boxes',
        label: 'Material Boxes',
        src: '/images/material-boxes/curseforge.002f3c6b.webp',
        alt: 'Material Boxes CurseForge release page',
        col: '5 / 8',
        row: '5 / 7',
        fit: 'cover',
      },
      {
        id: 'rerack-home',
        to: '/projects/rerack',
        label: 'Rerack — iPhone App',
        src: '/images/rerack/home-programs.5adc7f35.webp',
        srcLight: '/images/rerack/home-programs-light.cec11626.webp',
        alt: 'Rerack iPhone Home and Programs screens',
        col: '8 / 13',
        row: '4 / 7',
        fit: 'cover',
      },
    ],
  },
  {
    id: 'ml-economics',
    title: 'Machine Learning, Data & Economics',
    subtitle: 'Santa Cruz Rental Price Model, Barrett Honors Thesis, and Universal Basic Income.',
    tiles: [
      {
        id: 'ubi-art',
        to: '/projects/basic-income',
        label: 'Universal Basic Income',
        src: '/images/projects/basic-income.f93cb12c.webp',
        alt: 'Collage illustration on cobalt blue for Universal Basic Income vs. Targeted Welfare',
        col: '1 / 5',
        row: '1 / 4',
        fit: 'cover',
      },
      {
        id: 'rental-map',
        to: '/projects/rental-prices',
        label: 'Santa Cruz Rental Price Model',
        src: '/images/projects/rental-prices.65af222f.webp',
        alt: 'Santa Cruz Rental Price Model interactive map, $2,542/mo estimate, and feature attribution panel',
        col: '5 / 13',
        row: '1 / 5',
        fit: 'cover',
        pos: 'center top',
      },
      {
        id: 'thesis-cover',
        to: '/projects/thesis',
        label: 'Barrett Honors Thesis',
        src: '/images/projects/thesis-survey.65e848f6.webp',
        alt: 'Barrett Honors Thesis trade policy survey headline findings',
        col: '1 / 5',
        row: '4 / 7',
        fit: 'contain',
        tileBg: '#141414',
      },
      {
        id: 'thesis-gap',
        to: '/projects/thesis',
        label: 'Barrett Honors Thesis',
        src: '/images/thesis/perception-gap.d9824d9b.webp',
        alt: 'Barrett Honors Thesis economic literacy breakdown by economics background',
        col: '5 / 9',
        row: '5 / 7',
        fit: 'contain',
        tileBg: '#f6f5f0',
      },
      {
        id: 'capstone-seq',
        to: '/projects/cs-capstone',
        label: 'Shipment Quoting Microservice',
        src: '/pdfs/cs-capstone/figure2.png',
        alt: 'Rate request sequence diagram for the shipment quoting caching layer',
        col: '9 / 13',
        row: '5 / 7',
        fit: 'contain',
        plate: true,
      },
    ],
  },
]

function HeroShowcase() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [manual, setManual] = useState(false)
  const rootRef = useRef<HTMLElement>(null)
  const touchStartX = useRef<number | null>(null)
  const touchStartY = useRef<number | null>(null)

  useEffect(() => {
    if (manual || paused || COLLAGE_SLIDES.length < 2) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % COLLAGE_SLIDES.length)
    }, AUTOPLAY_MS)
    return () => window.clearInterval(timer)
  }, [manual, paused])

  const select = (next: number) => {
    setManual(true)
    setIndex((next + COLLAGE_SLIDES.length) % COLLAGE_SLIDES.length)
  }

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return
    touchStartX.current = e.touches[0].clientX
    touchStartY.current = e.touches[0].clientY
  }

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    const dy = e.changedTouches[0].clientY - touchStartY.current
    touchStartX.current = null
    touchStartY.current = null
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      select(dx < 0 ? index + 1 : index - 1)
    }
  }

  const active = COLLAGE_SLIDES[index]

  return (
    <section
      ref={rootRef}
      className="hero-showcase"
      aria-label="Featured work collages"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="hero-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {COLLAGE_SLIDES.map((slide, i) => {
          const isCurrent = i === index
          return (
            <div
              key={slide.id}
              className={`hero-slide${isCurrent ? ' hero-slide-active' : ''}`}
              aria-hidden={!isCurrent}
            >
              <div className="puzzle-grid">
                {slide.tiles.map((tile) => (
                  <Link
                    key={tile.id}
                    to={tile.to}
                    tabIndex={isCurrent ? 0 : -1}
                    className={`puzzle-tile${tile.plate ? ' puzzle-tile-plate' : ''}`}
                    style={{
                      gridColumn: tile.col,
                      gridRow: tile.row,
                      ...(tile.tileBg ? { backgroundColor: tile.tileBg } : {}),
                    }}
                    aria-label={tile.label}
                  >
                    <img
                      src={tile.src}
                      alt={tile.alt}
                      loading={i === 0 ? 'eager' : 'lazy'}
                      className={`puzzle-img puzzle-fit-${tile.fit ?? 'cover'}${tile.srcLight ? ' hero-img-dark' : ''}`}
                      style={tile.pos ? { objectPosition: tile.pos } : undefined}
                    />
                    {tile.srcLight && (
                      <img
                        src={tile.srcLight}
                        alt={tile.alt}
                        loading={i === 0 ? 'eager' : 'lazy'}
                        className={`puzzle-img puzzle-fit-${tile.fit ?? 'cover'} hero-img-light`}
                        style={tile.pos ? { objectPosition: tile.pos } : undefined}
                      />
                    )}
                    <span className="puzzle-tile-badge" aria-hidden="true">
                      <span className="puzzle-tile-badge-text">{tile.label}</span>
                      <ArrowOut />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )
        })}

        <button
          type="button"
          className="hero-arrow hero-arrow-prev"
          onClick={() => select(index - 1)}
          aria-label="Previous collage"
        >
          <svg width="20" height="20" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M10 3L5 8L10 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          className="hero-arrow hero-arrow-next"
          onClick={() => select(index + 1)}
          aria-label="Next collage"
        >
          <svg width="20" height="20" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div className="hero-bar">
        <div className="site-container hero-bar-inner">
          <div className="hero-bar-caption">
            <span className="hero-bar-title">{active.title}</span>
            <span className="hero-bar-sub">{active.subtitle}</span>
          </div>

          <div className="hero-bar-controls">
            <div className="hero-dots" role="tablist" aria-label="Showcase collages">
              {COLLAGE_SLIDES.map((slide, i) => {
                const isCurrent = i === index
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-label={`Show ${slide.title}`}
                    className={`hero-dot${isCurrent ? ' hero-dot-active' : ''}`}
                    onClick={() => select(i)}
                  >
                    <span className="hero-dot-mark" aria-hidden="true" />
                  </button>
                )
              })}
            </div>
            <div className="hero-bar-nav">
              <button
                type="button"
                className="hero-bar-step"
                onClick={() => select(index - 1)}
                aria-label="Previous collage"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M10 3L5 8L10 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                type="button"
                className="hero-bar-step"
                onClick={() => select(index + 1)}
                aria-label="Next collage"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroShowcase
