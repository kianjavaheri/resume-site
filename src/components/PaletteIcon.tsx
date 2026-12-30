import React from 'react'
import type { SearchEntry } from '../content/search'

// The mark in front of a palette row. Inline SVG because it takes the row's
// ink. A section has its own mark, keyed by its id on the home page; everything
// else is marked by what kind of result it is.
const SECTION: Record<string, React.ReactNode> = {
  about: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20c.8-3.8 3.8-6 7.5-6s6.7 2.2 7.5 6" />
    </>
  ),
  education: (
    <>
      <path d="M2.5 9.5 12 5l9.5 4.5L12 14z" />
      <path d="M6.5 11.5v4.7c1.5 1.5 3.3 2.3 5.5 2.3s4-.8 5.5-2.3v-4.7M21.5 9.5v5" />
    </>
  ),
  experience: (
    <>
      <rect x="3" y="7.5" width="18" height="12" rx="2" />
      <path d="M8.5 7.5V6a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 6v1.5M3 12.5h18" />
    </>
  ),
  skills: (
    <>
      <path d="M12 3.5 20.5 8 12 12.5 3.5 8z" />
      <path d="M3.5 12 12 16.5 20.5 12M3.5 16 12 20.5 20.5 16" />
    </>
  ),
  awards: (
    <>
      <circle cx="12" cy="9" r="5.5" />
      <path d="M8.5 13.5 7 21l5-2.5L17 21l-1.5-7.5" />
    </>
  ),
  contact: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3.5 7 12 13l8.5-6" />
    </>
  ),
}

const FOLDER = (
  <path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10.5h18" />
)

const KIND: Record<SearchEntry['kind'], React.ReactNode> = {
  section: FOLDER,
  project: FOLDER,
  course: (
    <path d="M12 6.5C10 5 7 4.5 3.5 4.5v13.5c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2V4.5C17 4.5 14 5 12 6.5zM12 6.5V20" />
  ),
  skill: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />,
  heading: <path d="M9.5 4 7.5 20M16.5 4l-2 16M4 9h16.5M3.5 15H20" />,
  text: (
    <>
      <path d="M6 3.5h8l4.5 4.5V19a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19V5A1.5 1.5 0 0 1 6 3.5z" />
      <path d="M8 12h7M8 16h5" />
    </>
  ),
}

function PaletteIcon({ entry }: { entry: SearchEntry }) {
  return (
    <svg
      className="palette-row-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {(entry.kind === 'section' && SECTION[entry.focus ?? '']) || KIND[entry.kind]}
    </svg>
  )
}

export default PaletteIcon
