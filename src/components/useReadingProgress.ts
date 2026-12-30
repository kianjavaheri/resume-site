import { useEffect, useRef } from 'react'

/**
 * Drives the reading progress line (SectionNav's bottom edge). Returns a ref to
 * put on the line itself. It measures the reading area where a page has one, so
 * the line is empty at its first section and full at the end of its last; the
 * colophon has none and measures the whole page.
 *
 * It writes `transform` straight to the node instead of holding the fraction in
 * state: this updates on every scroll frame, and a `setState` there would
 * re-render the whole paper — the thesis page is 20,478px of content. `scaleX`
 * on a composited transform is the same call `.nav::after` makes for the docked
 * hairline, and costs nothing per frame.
 *
 * The page's height is observed as well as measured: fonts and live blocks
 * change it without firing a resize.
 */
export function useReadingProgress() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const update = () => {
      // Read each time: the line moves between bars as pages change.
      const el = ref.current
      if (!el) return
      const area = document.querySelector('.paper-full-read')?.getBoundingClientRect()
      const doc = document.documentElement
      const scrollable = (area ? area.height : doc.scrollHeight) - window.innerHeight
      const read = area ? -area.top : window.scrollY
      // A page with nothing to scroll gets no line at all. A full bar on a
      // page that was never scrolled would be claiming something false.
      const fraction = scrollable > 8 ? Math.min(1, Math.max(0, read / scrollable)) : 0
      el.style.transform = `scaleX(${fraction})`
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    const ro = new ResizeObserver(update)
    ro.observe(document.body)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      ro.disconnect()
    }
  }, [])

  return ref
}
