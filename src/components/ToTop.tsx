import React, { useEffect, useRef, useState } from 'react'

/* "Top", in the bottom left corner of a project page (Kian, Dec 2026). It is
   there while the page wears its colour: from the moment the reading area
   takes over until More Work reaches it. The corner is empty beside the
   two-column text, but pictures and the survey run the full width, and in a
   narrow window the titles reach it, so it steps aside while one passes under
   it. Styled in Paper.css. */
const PASSING = ['.figure-strip', '.read-wrap:not(.read-row)', '.read-title', '.read-side .paper-figure']
  .map((s) => `.paper-full-read ${s}`)
  .join()

function ToTop() {
  const ref = useRef<HTMLButtonElement>(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const area = document.querySelector('.paper-full-read')?.getBoundingClientRect()
      const label = ref.current?.getBoundingClientRect()
      if (!area || !label) return
      // Half way down the screen is where the colour changes (useSectionScheme).
      const reading = area.top <= window.innerHeight / 2 && area.bottom > label.bottom
      const covered = [...document.querySelectorAll(PASSING)].some((el) => {
        const r = el.getBoundingClientRect()
        return r.top < label.bottom && r.bottom > label.top && r.left < label.right + 8
      })
      setOn(reading && !covered)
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
  }, [])

  return (
    <button
      ref={ref}
      type="button"
      className={`to-top${on ? ' to-top-on' : ''}`}
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      Top
    </button>
  )
}

export default ToTop
