import React, { useEffect, useRef, useState } from 'react'
import PdfModal, { withViewerParams } from './PdfModal'
import { contactLinks, isMailto } from '../content/contact-links'
import ArrowOut from './ArrowOut'
import CarouselDots, { CarouselCounter } from './CarouselDots'
import { useCarouselAutoplay } from './useCarouselAutoplay'
import Zoomable from './Zoomable'
import './../styling/components/About.css'

const images = [
  '/images/img1.jpg',
  '/images/img2.jpg',
  '/images/img3.jpg',
]

function preload(src: string): Promise<void> {
  return new Promise((resolve) => {
    let done = false
    const finish = () => {
      if (done) return
      done = true
      clearTimeout(timer)
      resolve()
    }
    const timer = setTimeout(finish, 3000)

    const img = new Image()
    img.onload = finish
    img.onerror = finish
    img.src = src
    if (img.complete) {
      finish()
      return
    }
    if (typeof img.decode === 'function') img.decode().then(finish, finish)
  })
}

function Gallery() {
  const [idx, setIdx] = useState(0)
  const ready = useRef<Set<number>>(new Set())
  const busy = useRef(false)
  const [outgoing, setOutgoing] = useState<number | null>(null)
  const [direction, setDirection] = useState<'right' | 'left'>('right')

  useEffect(() => {
    let cancelled = false
    for (const n of [idx + 1, idx - 1]) {
      const i = (n + images.length) % images.length
      if (i === idx || ready.current.has(i)) continue
      preload(images[i]).then(() => {
        if (!cancelled) ready.current.add(i)
      })
    }
    return () => { cancelled = true }
  }, [idx])

  const slideTo = async (next: number, dir: 'right' | 'left') => {
    if (busy.current || next === idx) return
    if (!ready.current.has(next)) {
      busy.current = true
      try {
        await preload(images[next])
      } finally {
        busy.current = false
      }
      ready.current.add(next)
    }
    setDirection(dir)
    setOutgoing(idx)
    setIdx(next)
  }

  const { rootRef, takeOver, pauseProps } = useCarouselAutoplay({
    count: images.length,
    advance: () => { void slideTo((idx + 1) % images.length, 'right') },
  })

  const go = (delta: number, dir: 'right' | 'left') => async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    takeOver()
    await slideTo((idx + delta + images.length) % images.length, dir)
  }

  const sliding = outgoing !== null

  return (
    <div className="about-gallery" ref={rootRef} {...pauseProps}>
      <Zoomable
        className="gallery-frame"
        slides={images.map((src, i) => ({ src, alt: `Photo ${i + 1}` }))}
        index={idx}
        onOpen={takeOver}
        onClose={(i) => void slideTo(i, i > idx ? 'right' : 'left')}
      >
        {sliding && (
          <img
            key={`out-${outgoing}`}
            src={images[outgoing]}
            alt=""
            aria-hidden="true"
            className={`gallery-img gallery-img-exit-${direction}`}
          />
        )}
        <img
          key={`in-${idx}`}
          src={images[idx]}
          alt={`Photo ${idx + 1}`}
          className={`gallery-img${sliding ? ` gallery-img-enter-${direction}` : ''}`}
          onLoad={() => ready.current.add(idx)}
          onAnimationEnd={() => setOutgoing(null)}
        />
        <CarouselCounter index={idx} count={images.length} />
      </Zoomable>
      <div className="gallery-controls">
        <button type="button" className="gallery-arrow" onClick={go(-1, 'left')} aria-label="Previous photo">
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M10 3L5 8L10 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <CarouselDots
          count={images.length}
          index={idx}
          itemLabel="photo"
          onSelect={(i) => {
            takeOver()
            void slideTo(i, i > idx ? 'right' : 'left')
          }}
        />
        <button type="button" className="gallery-arrow" onClick={go(1, 'right')} aria-label="Next photo">
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  )
}

function About() {
  const [resumeOpen, setResumeOpen] = useState(false)

  return (
    <>
      <section id="about" className="about-band">
        <div className="site-container">
          <div className="about-grid">
            <div className="about-copy">
              <p className="editorial-kicker">About</p>
              <h1 className="about-hero-name">Hi, I'm Kian Javaheri.</h1>
              <p className="about-bio">
                I am a recent graduate based in the Bay Area, California. I graduated Summa Cum Laude from Barrett, The Honors College at Arizona State University with dual B.S. degrees in Computer Science and Economics.
              </p>
              <p className="about-bio">
                In February 2027, I'll be joining Veeva Systems as an Associate Software Engineer, based in Pleasanton, California.
              </p>

              <div className="about-actions">
                <button
                  type="button"
                  className="about-resume-btn"
                  onClick={() => {
                    if (window.innerWidth <= 768) {
                      window.open(withViewerParams('/pdfs/resume.pdf'), '_blank', 'noopener,noreferrer')
                    } else {
                      setResumeOpen(true)
                    }
                  }}
                >
                  View Resume <ArrowOut />
                </button>
                <div className="about-inline-links">
                  {contactLinks.map((l) => (
                    <a
                      key={l.label}
                      href={l.href}
                      {...(isMailto(l.href) ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                      className="about-text-link"
                    >
                      {l.label} <ArrowOut />
                    </a>
                  ))}
                </div>
              </div>

              {/* Pentagram Image #4-style structured 2-column metadata grid */}
              <dl className="about-meta-grid">
                <div className="about-meta-item">
                  <dt>Based in</dt>
                  <dd>Bay Area, California</dd>
                </div>
                <div className="about-meta-item">
                  <dt>Incoming</dt>
                  <dd>Associate Software Engineer, Veeva Systems (Feb 2027)</dd>
                </div>
                <div className="about-meta-item">
                  <dt>Education</dt>
                  <dd>B.S. Computer Science &amp; B.S. Economics, ASU Barrett</dd>
                </div>
                <div className="about-meta-item">
                  <dt>Honors</dt>
                  <dd>Summa Cum Laude · GPA 3.93</dd>
                </div>
              </dl>
            </div>

            <div className="about-media">
              <Gallery />
            </div>
          </div>
        </div>
      </section>

      {resumeOpen && <PdfModal src="/pdfs/resume.pdf" onClose={() => setResumeOpen(false)} />}
    </>
  )
}

export default About
