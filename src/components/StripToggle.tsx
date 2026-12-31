import React from 'react'

// "Pause carousel", top left above a scrolling strip. Shared by the landing
// page's strips and the project pages'; styled in HeroShowcase.css.
function StripToggle({ paused, onToggle }: { paused: boolean; onToggle: () => void }) {
  return (
    <button type="button" className="strip-toggle" onClick={onToggle}>
      <svg width="0.5rem" height="0.5625rem" viewBox="0 0 8 9" aria-hidden="true">
        {paused ? (
          <path d="M1 0.5L7.5 4.5L1 8.5Z" fill="currentColor" />
        ) : (
          <path d="M0.5 0.5H2.5V8.5H0.5ZM5.5 0.5H7.5V8.5H5.5Z" fill="currentColor" />
        )}
      </svg>
      <span>{paused ? 'Play carousel' : 'Pause carousel'}</span>
    </button>
  )
}

export default StripToggle
