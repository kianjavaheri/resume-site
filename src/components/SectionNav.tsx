import React, { useEffect, useRef, useState } from 'react'
import { rootScale } from '../util/rootScale'

export interface SectionLink {
  id: string
  title: string
}

/* A project page's contents, as a row pinned under the nav (Kian, Dec 2026).
   It took over from the sticky sidebar list: it slides in once the reading
   area reaches the top, marks the section being read, and goes away again at
   More Work. When the nav hides on scroll down the row rises to the top of
   the screen, and drops back below the nav when that returns.

   The reading progress line is its bottom edge. Rendered by Navbar, which
   knows whether the nav is showing (`lowered`); styled in Nav.css. */

// How far down the screen a section's top counts as "being read".
const READ_LINE = 160

function SectionNav({
  items,
  lowered,
  progressRef,
}: {
  items: SectionLink[]
  lowered: boolean
  progressRef?: React.RefObject<HTMLDivElement>
}) {
  const [on, setOn] = useState(false)
  const [active, setActive] = useState('')
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const area = document.querySelector('.paper-full-read')?.getBoundingClientRect()
      const line = READ_LINE * rootScale()
      setOn(Boolean(area && area.top <= line && area.bottom > line))
      let current = items[0]?.id ?? ''
      for (const { id } of items) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = id
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [items])

  // A long list scrolls sideways; keep the current section in sight.
  useEffect(() => {
    const list = listRef.current
    const link = list?.querySelector<HTMLElement>('[aria-current]')
    if (!list || !link) return
    list.scrollTo({
      left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2,
      behavior: 'smooth',
    })
  }, [active])

  return (
    <nav
      className={`section-nav${on ? ' section-nav-on' : ''}${lowered ? ' section-nav-lowered' : ''}`}
      aria-label="Contents"
    >
      <div ref={listRef} className="section-nav-list">
        {items.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className={`section-nav-link${s.id === active ? ' section-nav-active' : ''}`}
            aria-current={s.id === active ? 'location' : undefined}
            onClick={(e) => {
              e.preventDefault()
              document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }}
          >
            {s.title}
          </a>
        ))}
      </div>
      <div className="paper-progress" ref={progressRef} aria-hidden="true" />
    </nav>
  )
}

export default SectionNav
