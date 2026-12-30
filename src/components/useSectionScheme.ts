import { useLayoutEffect, useRef } from 'react'

// The colours a section can ask for. Each name is a --ground-* hex and a
// `:root[data-scheme]` block in App.css: this file only picks one.
export type Scheme =
  | 'black'
  | 'white'
  | 'burgundy'
  | 'periwinkle'
  | 'lime'
  | 'graphite'
  | 'blue'
  | 'green'
  | 'brown'
  | 'red'

// [selector, scheme] in page order. A section with no entry keeps the colour
// of the one before it, which is how Experience stays on About's periwinkle,
// Awards and Skills on Education's lime and the footer on Contact's black.
export type SchemeMap = ReadonlyArray<readonly [string, Scheme]>

// Snapshot the visible colour before replacing the base. If a swipe
// reverses mid-fade, both layers contribute to the next starting colour.
function visibleColour(base: HTMLElement, previous: HTMLElement) {
  const target = getComputedStyle(base).backgroundColor
  const overlay = getComputedStyle(previous)
  const opacity = Number(overlay.opacity)
  if (!opacity) return target
  return `color-mix(in srgb, ${overlay.backgroundColor} ${opacity * 100}%, ${target})`
}

/* Recolours the whole page as you scroll, after DBCo's site (Dec 2026).
 *
 * The active section is the LAST listed one whose top has passed the middle of
 * the viewport. Two attributes go on <html>:
 *
 *   data-backdrop  at once: a fixed layer behind the page fades to the colour.
 *   data-scheme    halfway through the fade: every colour token switches, once.
 *
 * Split because fading the tokens themselves restyled and repainted the whole
 * page on every frame, which lagged on Windows. See App.css.
 *
 * On <html> rather than on the page's own element so the root-painted things
 * follow too: the scrollbar, the compact nav bar, the search drawer and the
 * command palette.
 *
 * Mounting and unmounting are instant (`scheme-instant`): arriving mid-page
 * by the back button paints the right colour at once, and leaving for another
 * page doesn't fade it to black. `map` must be stable between renders.
 *
 * `plain` holds every section at black; flipping it fades like a scroll does. */
export function useSectionScheme(map: SchemeMap, plain = false) {
  const plainRef = useRef(plain)
  const updateRef = useRef<(() => void) | null>(null)

  // Declared first, so the effect below mounts with the current value.
  useLayoutEffect(() => {
    plainRef.current = plain
    updateRef.current?.()
  }, [plain])

  useLayoutEffect(() => {
    const root = document.documentElement
    const base = document.getElementById('page-backdrop')!
    const previous = document.getElementById('previous-backdrop')!
    let fade: Animation | undefined
    const els = map
      .map(([sel, scheme]) => [document.querySelector<HTMLElement>(sel), scheme] as const)
      .filter((e): e is readonly [HTMLElement, Scheme] => e[0] !== null)
    if (!els.length) return

    const pick = (): Scheme => {
      if (plainRef.current) return 'black'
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
      // Read the painted colour, so the style is resolved with the transition
      // off before the class comes back off.
      void getComputedStyle(base).backgroundColor
      requestAnimationFrame(() => root.classList.remove('scheme-instant'))
    }

    let current = pick()
    instant(() => {
      root.setAttribute('data-backdrop', current)
      root.setAttribute('data-scheme', current)
    })

    let raf = 0
    let ink = 0
    const update = () => {
      raf = 0
      const s = pick()
      if (s === current) return
      current = s
      const style = getComputedStyle(root)
      const duration = Number(style.getPropertyValue('--scheme-fade-ms'))
      const from = visibleColour(base, previous)
      fade?.cancel()
      window.clearTimeout(ink)
      root.setAttribute('data-backdrop', s)
      if (!duration) {
        root.setAttribute('data-scheme', s)
        return
      }

      // WebKit can skip a fixed background-color transition during a swipe.
      // Fade a solid layer instead so the compositor only changes opacity.
      previous.style.backgroundColor = from
      fade = previous.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration,
        easing: style.getPropertyValue('--ease-in-out-cubic').trim(),
      })
      ink = window.setTimeout(() => root.setAttribute('data-scheme', s), duration / 2)
    }
    updateRef.current = update
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      updateRef.current = null
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
      fade?.cancel()
      window.clearTimeout(ink)
      instant(() => {
        root.removeAttribute('data-backdrop')
        root.removeAttribute('data-scheme')
      })
    }
  }, [map])
}
