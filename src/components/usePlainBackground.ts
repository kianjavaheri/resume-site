import { useSyncExternalStore } from 'react'

// "Black background" on the project pages, for readers the project colours
// strain (Kian, Dec 2026). One choice for every project page, remembered
// between visits. The button is in Navbar; Paper hands it to useSectionScheme.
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
