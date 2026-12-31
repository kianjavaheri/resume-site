import { useEffect, useState } from 'react'

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches
  )

  useEffect(() => {
    const mq = window.matchMedia(query)
    const sync = () => setMatches(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [query])

  return matches
}

// Phones, either way up, search in the nav's full-width drawer (Navbar.tsx).
// Everything larger gets the command palette.
export function usePhoneSearch() {
  const narrow = useIsMobile()
  const landscape = usePhoneLandscape()
  return narrow || landscape
}

export function useIsMobile() {
  return useMediaQuery('(max-width: 768px)')
}

// Short landscape screens can straddle the normal mobile breakpoint. Touch only:
// a laptop at 200-300% zoom is this short and wide too, and gets the ordinary
// layouts for its width.
export function usePhoneLandscape() {
  return useMediaQuery('(pointer: coarse) and (orientation: landscape) and (max-height: 540px) and (max-width: 1024px)')
}
