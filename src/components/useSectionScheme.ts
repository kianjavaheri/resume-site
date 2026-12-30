import { useLayoutEffect } from 'react'

// The colours a section can ask for. Each name is a `:root[data-scheme]` block
// in App.css, and that is where the hexes live: this file only picks one.
export type Scheme = 'black' | 'white' | 'periwinkle' | 'lime'

// [selector, scheme] in page order. A section with no entry keeps the colour
// of the one before it, which is how Experience stays on About's periwinkle,
// Awards and Skills on Education's lime and the footer on Contact's black.
export type SchemeMap = ReadonlyArray<readonly [string, Scheme]>

/* Recolours the whole page as you scroll, after DBCo's site (Dec 2026).
 *
 * The active section is the LAST listed one whose top has passed the middle of
 * the viewport. Its name goes on <html> as `data-scheme`, and App.css
 * crossfades the three registered colour tokens (0.6s) — everything else is
 * mixed from them, so the whole page moves together.
 *
 * On <html> rather than on `.home` so the root-painted things follow too: the
 * scrollbar, the compact nav bar, the search drawer and the command palette,
 * which renders outside `.home`.
 *
 * Mounting and unmounting are instant (`scheme-instant`): arriving mid-page
 * by the back button paints the right colour at once, and leaving for a
 * project page doesn't fade it from lime to black. */
export function useSectionScheme(map: SchemeMap) {
  useLayoutEffect(() => {
    const root = document.documentElement
    const els = map
      .map(([sel, scheme]) => [document.querySelector<HTMLElement>(sel), scheme] as const)
      .filter((e): e is readonly [HTMLElement, Scheme] => e[0] !== null)
    if (!els.length) return

    const pick = () => {
      const line = window.innerHeight / 2
      let scheme = els[0][1]
      for (const [el, s] of els) {
        if (el.getBoundingClientRect().top <= line) scheme = s
        else break
      }
      return scheme
    }

    const instant = (fn: () => void) => {
      root.classList.add('scheme-instant')
      fn()
      // Read a token, so the style is resolved with the transition off before
      // the class comes back off.
      void getComputedStyle(root).getPropertyValue('--bgcolor')
      requestAnimationFrame(() => root.classList.remove('scheme-instant'))
    }

    instant(() => root.setAttribute('data-scheme', pick()))

    let raf = 0
    const update = () => {
      raf = 0
      const s = pick()
      if (root.getAttribute('data-scheme') !== s) root.setAttribute('data-scheme', s)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
      instant(() => root.removeAttribute('data-scheme'))
    }
  }, [map])
}
