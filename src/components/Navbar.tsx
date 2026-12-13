import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { works } from '../content/projects'
import { excerpt, search, type SearchEntry, type SearchKind } from '../content/search'
import { flushSync } from 'react-dom'
import SearchIcon from './SearchIcon'
import CaretDown from './CaretDown'
import { openPalette, shortcutLabel } from './openPalette'
import './../styling/components/Nav.css'

const KIND_LABEL: Record<SearchKind, string> = {
  section: 'Section',
  project: 'Project',
  course: 'Course',
  skill: 'Skill',
  heading: 'Heading',
  text: 'In text',
}

interface NavbarProps {
  switchTheme: () => void
  isChecked: () => boolean
  progressRef?: React.RefObject<HTMLDivElement>
}

function Navbar({ switchTheme, isChecked, progressRef }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchSel, setSearchSel] = useState(0)

  const searchInputRef = useRef<HTMLInputElement>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const isHome = location.pathname === '/'
  const isWorkPage = location.pathname.startsWith('/projects/')

  useEffect(() => {
    setMenuOpen(false)
    setWorkMenuOpen(false)
    setSearchOpen(false)
  }, [location.pathname])

  // Open the drawer and focus its input inside the click itself. flushSync
  // applies the open class before focus() runs, and focusing within the user's
  // gesture is what lets iOS raise the keyboard (a focus from a later frame
  // is refused there). The effect below keeps a frame-later focus as backup.
  const openSearch = () => {
    flushSync(() => setSearchOpen(true))
    searchInputRef.current?.focus()
  }

  // Focus input & handle Escape when the Pentagram search drawer opens
  useEffect(() => {
    if (!searchOpen) return
    setSearchSel(0)
    const id = requestAnimationFrame(() => searchInputRef.current?.focus())
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('keydown', onKey)
    }
  }, [searchOpen])

  useEffect(() => {
    setSearchSel(0)
  }, [searchQuery])

  const searchResults = useMemo(
    // An empty field lists the site's sections only, not the projects: the
    // drawer opens on the nav, and the projects are a keystroke away.
    () =>
      searchOpen
        ? searchQuery.trim()
          ? search(searchQuery)
          : search('').filter((e) => e.kind === 'section')
        : [],
    [searchOpen, searchQuery]
  )

  const runSearchEntry = (entry: SearchEntry) => {
    setSearchOpen(false)
    setSearchQuery('')
    requestAnimationFrame(() => {
      if (entry.path.startsWith('/projects/')) {
        navigate(entry.hash ? `${entry.path}#${entry.hash}` : entry.path)
        return
      }
      if (location.pathname === '/') {
        if (entry.focus) {
          document.getElementById(entry.focus)?.scrollIntoView({ behavior: 'smooth' })
        }
        return
      }
      navigate('/', { state: entry.focus ? { focus: entry.focus } : null })
    })
  }

  const onSearchKeyDown = (e: React.KeyboardEvent) => {
    if (!searchResults.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSearchSel((s) => (s + 1) % searchResults.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSearchSel((s) => (s - 1 + searchResults.length) % searchResults.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      runSearchEntry(searchResults[searchSel])
    }
  }

  const close = () => setMenuOpen(false)

  const [workMenuOpen, setWorkMenuOpen] = useState(false)
  const [drop, setDrop] = useState({ left: 0, top: 0 })
  const navRef = useRef<HTMLElement>(null)
  const workLinkRef = useRef<HTMLAnchorElement>(null)
  const closeTimer = useRef<number>()

  const openDropdown = () => {
    window.clearTimeout(closeTimer.current)
    const link = workLinkRef.current
    const nav = navRef.current
    if (link && nav) {
      const rect = link.getBoundingClientRect()
      const navRect = nav.getBoundingClientRect()
      const maxLeft = Math.max(16, window.innerWidth - 280)
      setDrop({ left: Math.min(rect.left, maxLeft), top: navRect.bottom })
    }
    setWorkMenuOpen(true)
  }

  const keepDropdown = () => window.clearTimeout(closeTimer.current)

  const closeDropdown = () => {
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setWorkMenuOpen(false), 120)
  }

  useEffect(() => {
    if (!workMenuOpen) return
    const onResize = () => setWorkMenuOpen(false)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [workMenuOpen])

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  const goToSection = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    close()
    setWorkMenuOpen(false)
    if (isHome) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
      history.replaceState(null, '', '/')
    } else {
      navigate('/', { state: { focus: id } })
    }
  }

  return (
    <>
      <header ref={navRef} className="site-header">
        <div className="site-header-inner">
          <Link
            to="/"
            className="site-wordmark"
            onClick={() => {
              close()
              if (isHome) window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          >
            Kian Javaheri
          </Link>

          <nav className="site-nav" aria-label="Primary">
            <a
              href="/#projects"
              ref={workLinkRef}
              className={`site-nav-link site-nav-has-menu${isWorkPage ? ' site-nav-active' : ''}${workMenuOpen ? ' site-nav-menu-open' : ''}`}
              onClick={goToSection('projects')}
              onMouseEnter={openDropdown}
              onMouseLeave={closeDropdown}
            >
              Work
              <CaretDown />
            </a>
            <a href="/#about" className="site-nav-link" onClick={goToSection('about')}>
              About
            </a>
            <a href="/#contact" className="site-nav-link" onClick={goToSection('contact')}>
              Contact
            </a>
            <button
              type="button"
              className="site-nav-icon-btn"
              onClick={() => {
                setWorkMenuOpen(false)
                openSearch()
              }}
              aria-label="Search"
              title={`Search (${shortcutLabel()} for command palette)`}
            >
              <SearchIcon />
            </button>
            <button
              type="button"
              className="site-nav-link site-nav-theme"
              onClick={switchTheme}
              aria-label={`Switch to ${isChecked() ? 'light' : 'dark'} theme`}
              title={`Switch to ${isChecked() ? 'light' : 'dark'} theme`}
            >
              {isChecked() ? 'Light' : 'Dark'}
            </button>
          </nav>

          <div className="site-mobile-controls">
            <button
              type="button"
              className="site-nav-icon-btn"
              onClick={() => {
                close()
                openSearch()
              }}
              aria-label="Search"
            >
              <SearchIcon />
            </button>
            <button
              type="button"
              className="site-hamburger"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            >
              {menuOpen ? (
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M4 4L16 16M16 4L4 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
                </svg>
              ) : (
                <svg width="22" height="20" viewBox="0 0 22 20" fill="none" aria-hidden="true">
                  <path d="M1 6.5H21M1 13.5H21" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {progressRef ? (
          <div className="paper-progress" ref={progressRef} aria-hidden="true" />
        ) : null}
      </header>

      {/* Pentagram-style full-width top search drawer (Command Palette remains on ⌘K / /) */}
      <div
        className={`nav-search-backdrop${searchOpen ? ' nav-search-open' : ''}`}
        aria-hidden={!searchOpen}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) setSearchOpen(false)
        }}
      >
        <div className="nav-search-drawer" role="dialog" aria-modal={searchOpen} aria-label="Search">
          <div className="nav-search-top">
            <Link
              to="/"
              className="site-wordmark"
              tabIndex={searchOpen ? 0 : -1}
              onClick={() => setSearchOpen(false)}
            >
              Kian Javaheri
            </Link>
            <button
              type="button"
              className="nav-search-close"
              tabIndex={searchOpen ? 0 : -1}
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path d="M4 4L14 14M14 4L4 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <form
            className="nav-search-form"
            onSubmit={(e) => {
              e.preventDefault()
              if (searchResults[searchSel]) runSearchEntry(searchResults[searchSel])
            }}
          >
            <input
              ref={searchInputRef}
              type="text"
              className="nav-search-input"
              tabIndex={searchOpen ? 0 : -1}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={onSearchKeyDown}
              placeholder="Find work by project, topic, skill, or course"
              autoComplete="off"
              spellCheck={false}
            />
            <button type="submit" className="nav-search-submit" tabIndex={searchOpen ? 0 : -1}>
              Search
            </button>
          </form>

          {searchOpen && (
            <div className="nav-search-results" role="listbox" aria-label="Search results">
              {searchResults.length === 0 ? (
                <p className="nav-search-empty">Nothing matches “{searchQuery.trim()}”.</p>
              ) : (
                searchResults.slice(0, 8).map((entry, i) => (
                  <button
                    key={`${entry.path}${entry.hash ?? ''}-${entry.kind}-${i}`}
                    type="button"
                    role="option"
                    aria-selected={i === searchSel}
                    className={`nav-search-row${i === searchSel ? ' nav-search-row-active' : ''}`}
                    onMouseEnter={() => setSearchSel(i)}
                    onClick={() => runSearchEntry(entry)}
                  >
                    <span className="nav-search-row-main">
                      <span className="nav-search-row-title">{entry.title}</span>
                      {entry.subtitle && (
                        <span className="nav-search-row-sub">{entry.subtitle}</span>
                      )}
                      {entry.kind === 'text' && entry.body && (
                        <span className="nav-search-row-snippet">
                          {excerpt(entry.body, searchQuery, 120)}
                        </span>
                      )}
                    </span>
                    <span className="nav-search-row-kind">{KIND_LABEL[entry.kind]}</span>
                  </button>
                ))
              )}
            </div>
          )}

          <div className="nav-search-foot">
            <span>Enter to open · Esc to close</span>
            <button
              type="button"
              className="nav-search-palette-link"
              tabIndex={searchOpen ? 0 : -1}
              onClick={() => {
                setSearchOpen(false)
                requestAnimationFrame(() => openPalette())
              }}
            >
              Open quick palette ({shortcutLabel()})
            </button>
          </div>
        </div>
      </div>

      {workMenuOpen && !searchOpen && (
        <div
          className="nav-dropdown"
          style={{ left: drop.left, top: drop.top }}
          onMouseEnter={keepDropdown}
          onMouseLeave={closeDropdown}
        >
          <div className="nav-dropdown-panel">
            {works.map((w) => (
              <Link
                key={w.to}
                to={w.to}
                className={location.pathname === w.to ? 'nav-dropdown-active' : undefined}
                onClick={() => setWorkMenuOpen(false)}
              >
                {w.navLabel ?? w.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      {menuOpen && (
        <div className="mobile-menu" role="dialog" aria-label="Navigation menu">
          <a href="/#projects" onClick={goToSection('projects')}>Work</a>
          <a href="/#about" onClick={goToSection('about')}>About</a>
          <a href="/#contact" onClick={goToSection('contact')}>Contact</a>
          <button
            type="button"
            className="mobile-menu-action"
            onClick={() => {
              switchTheme()
              close()
            }}
          >
            Theme: {isChecked() ? 'Switch to Light' : 'Switch to Dark'}
          </button>
        </div>
      )}
    </>
  )
}

export default Navbar
