import { useEffect, useSyncExternalStore } from 'react'

// "Black background" on Home and the project pages, for readers the colours
// strain (Kian, Dec 2026). One choice for the whole site, remembered between
// visits. The button is in Navbar; the pages hand it to useSectionScheme.
const KEY = 'plain-background'

const read = () => {
  // Storage can throw outright (blocked cookies): that reader gets the colours,
  // and the button still works for the visit.
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

let plain = read()
const listeners = new Set<() => void>()

const set = (next: boolean) => {
  plain = next
  listeners.forEach((l) => l())
}

export function togglePlainBackground() {
  set(!plain)
  try {
    if (plain) localStorage.setItem(KEY, '1')
    else localStorage.removeItem(KEY)
  } catch {
    // Not remembered; see above.
  }
}

// Another tab changed it.
window.addEventListener('storage', (e) => {
  if (e.key === KEY || e.key === null) set(read())
})

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export const usePlainBackground = () => useSyncExternalStore(subscribe, () => plain)

// T does what the button does, on the pages that have one.
export function usePlainBackgroundKey(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 't' || e.repeat) return
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
      if (
        e.target instanceof Element &&
        e.target.closest('input, textarea, select, [contenteditable], [role="dialog"]')
      ) {
        return
      }
      // A picture or a PDF is open over the page.
      if (document.body.style.overflow === 'hidden') return
      togglePlainBackground()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enabled])
}
