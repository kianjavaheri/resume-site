import React from 'react'
import { togglePlainBackground, usePlainBackground } from './usePlainBackground'

// Next to Search on a project page: swaps the project's colour for black. The
// circle is half filled while the colour is on and empty while it is off, so
// it answers even at the top of the page, which is black either way.
function BackgroundToggle({ tabIndex }: { tabIndex?: number }) {
  const plain = usePlainBackground()
  return (
    <button
      type="button"
      className="site-bg-toggle"
      tabIndex={tabIndex}
      onClick={togglePlainBackground}
      aria-pressed={plain}
      aria-label="Black background"
      title={plain ? 'Use the project’s color' : 'Use a black background'}
    >
      <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.5" />
        {plain ? null : <path d="M9 2a7 7 0 0 1 0 14z" fill="currentColor" />}
      </svg>
    </button>
  )
}

export default BackgroundToggle
