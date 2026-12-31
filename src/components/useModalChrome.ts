import { useEffect } from 'react'

/**
 * The bits every overlay on the site needs: the page behind it stops
 * scrolling, and Escape closes it. Shared by the image popup (Zoomable) and
 * the command palette so the two can't drift apart.
 */
export function useModalChrome(onClose: () => void) {
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])
}
