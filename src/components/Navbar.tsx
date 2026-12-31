import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { excerpt, search, type SearchEntry, type SearchKind } from '../content/search'
import { flushSync } from 'react-dom'
import { useIsMobile, usePhoneLandscape, usePhoneSearch } from './useIsMobile'
import { contactLinks, isMailto } from '../content/contact-links'
import BackgroundToggle from './BackgroundToggle'
import SectionNav, { type SectionLink } from './SectionNav'
import Tip from './Tip'
import { DRAWER_EVENT, openPalette, shortcutLabel } from './openPalette'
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
  progressRef?: React.RefObject<HTMLDivElement>
  // A project page's sections: they get a row of their own under the nav.
  sections?: SectionLink[]
  // A page with colours: offer black instead.
  backgroundToggle?: boolean
}

function Navbar({ progressRef, sections, backgroundToggle }: NavbarProps) {
  const mobile = useIsMobile()
  const headerRef = useRef<HTMLElement>(null)
  const menuRef = useRef<HTMLDialogElement>(null)
  const close = () => menuRef.current?.close()
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchSel, setSearchSel] = useState(0)

  const searchInputRef = useRef<HTMLInputElement>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const isHome = location.pathname === '/'
  const landscape = usePhoneLandscape()
  const landscapeHome = isHome && landscape
  const isWorkPage = location.pathname.startsWith('/projects/')

  useEffect(() => {
    close()
    setSearchOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!mobile || landscapeHome) close()
  }, [mobile, landscapeHome])

  // Search is the command palette, except on a phone, where this drawer stands
  // in for it (Kian, Dec 2026).
  const phoneSearch = usePhoneSearch()

  // Open the drawer and focus its input inside the click itself. flushSync
  // applies the open class before focus() runs, and focusing within the user's
  // gesture is what lets iOS raise the keyboard (a focus from a later frame
  // is refused there). The effect below keeps a frame-later focus as backup.
  const openDrawer = () => {
    close()
    flushSync(() => setSearchOpen(true))
    searchInputRef.current?.focus()
  }
  const openSearch = () => (phoneSearch ? openDrawer() : openPalette())

  // The palette's keys, pressed on a phone-sized screen.
  useEffect(() => {
    if (!phoneSearch) {
      setSearchOpen(false)
      return
    }
    window.addEventListener(DRAWER_EVENT, openDrawer)
    return () => window.removeEventListener(DRAWER_EVENT, openDrawer)
  }, [phoneSearch])

  // Focus input & handle Escape when the search drawer opens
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

  // The compact bar (desktop) and the sticky bar (<=768px) hide while the
  // reader scrolls down and come back on any scroll up, after the reference.
  // Desktop Home: the compact bar only exists once the masthead has scrolled
  // out of view; above that the masthead itself is the nav. Every other page
  // has no masthead: the compact bar is its nav from the top of the page.
  const [compactShown, setCompactShown] = useState(false)
  const [barHidden, setBarHidden] = useState(false)
  const showCompact = isHome ? compactShown : !barHidden

  useEffect(() => {
    let lastY = window.scrollY
    let raf = 0
    const update = () => {
      raf = 0
      const y = window.scrollY
      const dy = y - lastY
      if (Math.abs(dy) < 3) return
      lastY = y
      const mastheadBottom = headerRef.current?.offsetHeight ?? 0
      setCompactShown(y > mastheadBottom && dy < 0)
      setBarHidden(y > mastheadBottom && dy > 0)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  useEffect(() => {
    setCompactShown(false)
    setBarHidden(false)
  }, [location.pathname])

  const goToSection = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    close()
    setCompactShown(false)
    if (isHome) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
      history.replaceState(null, '', '/')
    } else {
      navigate('/', { state: { focus: id } })
    }
  }

  const wordmark = (
    <Link
      to="/"
      className="site-wordmark"
      onClick={() => {
        close()
        if (isHome) window.scrollTo({ top: 0, behavior: 'smooth' })
      }}
    >
      <span>Kian</span> <span>Javaheri</span>
    </Link>
  )

  return (
    <>
      <header ref={headerRef} className={`site-header${landscapeHome ? ' site-header-landscape' : ''}${isHome ? '' : ' site-header-page'}${barHidden ? ' site-header-hidden' : ''}`}>
        <div className="site-header-inner">
          {wordmark}

          <nav className="site-nav" aria-label="Primary">
            <a
              href="/#projects"
              className={`site-nav-link${isHome || isWorkPage ? ' site-nav-active' : ''}`}
              onClick={goToSection('projects')}
            >
              Work
            </a>
            <a href="/#about" className="site-nav-link" onClick={goToSection('about')}>
              About
            </a>
            <button type="button" className="site-nav-link landscape-search" onClick={openSearch}>
              Search
            </button>
            <a href="/#contact" className="site-nav-link" onClick={goToSection('contact')}>
              Contact
            </a>
          </nav>

          <div className="site-nav-utils">
            <button
              type="button"
              className="site-nav-link"
              onClick={openSearch}
              aria-keyshortcuts="Meta+K Control+K"
            >
              Search
              <Tip keys={shortcutLabel()} />
            </button>
            {backgroundToggle && <BackgroundToggle />}
          </div>

          {backgroundToggle && <BackgroundToggle />}
          <button
            type="button"
            className="site-hamburger"
            aria-haspopup="dialog"
            aria-label="Open menu"
            onClick={() => {
              const menu = menuRef.current
              if (!menu) return
              // Start on the dialog itself. Safari otherwise outlines the first link.
              menu.autofocus = true
              menu.showModal()
              menu.focus({ preventScroll: true })
              menu.scrollTop = 0
            }}
          >
            <span />
          </button>
        </div>

        {progressRef && !sections?.length ? (
          <div className="paper-progress" ref={progressRef} aria-hidden="true" />
        ) : null}
      </header>

      {/* The compact bar: the masthead on one line, "KJ" for the name. The
          only desktop nav off Home. */}
      <div className={`site-compact${showCompact && !searchOpen ? ' site-compact-shown' : ''}`}>
        <div className="site-compact-inner">
          <Link
            to="/"
            className="site-wordmark"
            aria-label="Kian Javaheri, home"
            tabIndex={showCompact ? undefined : -1}
            onClick={() => {
              if (isHome) window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          >
            KJ
          </Link>
          <nav className="site-compact-links" aria-label="Primary, compact">
            <a
              href="/#projects"
              className={`site-nav-link${isHome || isWorkPage ? ' site-nav-active' : ''}`}
              tabIndex={showCompact ? undefined : -1}
              onClick={goToSection('projects')}
            >
              Work
            </a>
            <a href="/#about" className="site-nav-link" tabIndex={showCompact ? undefined : -1} onClick={goToSection('about')}>
              About
            </a>
            <a href="/#contact" className="site-nav-link" tabIndex={showCompact ? undefined : -1} onClick={goToSection('contact')}>
              Contact
            </a>
          </nav>
          <div className="site-compact-utils">
            <button
              type="button"
              className="site-nav-link"
              tabIndex={showCompact ? undefined : -1}
              onClick={openSearch}
              aria-keyshortcuts="Meta+K Control+K"
            >
              Search
              <Tip keys={shortcutLabel()} />
            </button>
            {backgroundToggle ? <BackgroundToggle tabIndex={showCompact ? undefined : -1} /> : null}
          </div>
        </div>
      </div>

      {sections?.length ? (
        <SectionNav items={sections} lowered={!barHidden && !searchOpen} progressRef={progressRef} />
      ) : null}

      {/* Search on a phone: a full-width drawer from the top. */}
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
              <svg width="1.125rem" height="1.125rem" viewBox="0 0 18 18" fill="none" aria-hidden="true">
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
              placeholder="Search this site"
              aria-label="Search this site"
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
                searchResults.map((entry, i) => (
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
        </div>
      </div>

      <dialog ref={menuRef} className="mobile-menu" aria-label="Navigation menu">
        <div className="mobile-menu-top">
          {wordmark}
          {backgroundToggle && <BackgroundToggle />}
          <button type="button" className="site-hamburger" onClick={close} aria-label="Close menu">
            <span />
          </button>
        </div>
        <nav className="mobile-menu-links" aria-label="Mobile navigation">
          <a href="/#projects" onClick={goToSection('projects')}>Work</a>
          <a href="/#about" onClick={goToSection('about')}>About</a>
          <button type="button" onClick={() => { close(); openSearch() }}>Search</button>
          <a href="/#contact" onClick={goToSection('contact')}>Contact</a>
        </nav>
        <div className="mobile-menu-footer">
          <span>Social</span>
          <div>
            {contactLinks.filter(link => !isMailto(link.href)).map(link => (
              <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>
            ))}
          </div>
        </div>
      </dialog>
    </>
  )
}

export default Navbar
