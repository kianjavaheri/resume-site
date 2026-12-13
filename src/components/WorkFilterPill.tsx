import React, { useEffect, useRef, useState } from 'react'
import CaretDown from './CaretDown'
import {
  WORK_DISCIPLINES,
  WORK_DOMAINS,
  type WorkDiscipline,
  type WorkDomain,
} from '../content/projects'
import './../styling/components/WorkFilterPill.css'

export type DisciplineFilter = 'All Work' | WorkDiscipline
export type DomainFilter = 'All Areas' | WorkDomain

interface WorkFilterPillProps {
  discipline: DisciplineFilter
  domain: DomainFilter
  onChangeDiscipline: (v: DisciplineFilter) => void
  onChangeDomain: (v: DomainFilter) => void
}

function WorkFilterPill({
  discipline,
  domain,
  onChangeDiscipline,
  onChangeDomain,
}: WorkFilterPillProps) {
  const [openMenu, setOpenMenu] = useState<'discipline' | 'domain' | null>(null)
  const [hidden, setHidden] = useState(false)
  const [centered, setCentered] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY < 60 : true
  )
  const pillRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const syncPosition = () => {
      const header = document.querySelector('.site-header')
      const threshold = header ? header.getBoundingClientRect().height : 60
      setCentered(window.scrollY < threshold)
    }
    syncPosition()
    window.addEventListener('scroll', syncPosition, { passive: true })
    window.addEventListener('resize', syncPosition, { passive: true })
    return () => {
      window.removeEventListener('scroll', syncPosition)
      window.removeEventListener('resize', syncPosition)
    }
  }, [])

  useEffect(() => {
    const contact = document.getElementById('contact')
    if (!contact || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([entry]) => {
        setHidden(entry.isIntersecting)
        if (entry.isIntersecting) setOpenMenu(null)
      },
      { threshold: 0.15 }
    )
    io.observe(contact)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!openMenu) return
    const onPointerDown = (e: MouseEvent) => {
      if (!pillRef.current?.contains(e.target as Node)) setOpenMenu(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [openMenu])

  const disciplineOptions: DisciplineFilter[] = ['All Work', ...WORK_DISCIPLINES]
  const domainOptions: DomainFilter[] = ['All Areas', ...WORK_DOMAINS]

  const pickDiscipline = (val: DisciplineFilter) => {
    onChangeDiscipline(val)
    setOpenMenu(null)
  }

  const pickDomain = (val: DomainFilter) => {
    onChangeDomain(val)
    setOpenMenu(null)
  }

  return (
    <div
      className={`filter-pill-wrap${centered && !hidden ? ' filter-pill-centered' : ''}${hidden ? ' filter-pill-hidden' : ''}`}
      ref={pillRef}
      aria-hidden={hidden}
    >
      <div className="filter-pill" role="region" aria-label="Filter projects">
        <span className="filter-pill-static">Check out</span>

        <div className="filter-pill-slot">
          <button
            type="button"
            className={`filter-pill-trigger${openMenu === 'discipline' ? ' filter-pill-trigger-open' : ''}`}
            aria-expanded={openMenu === 'discipline'}
            onClick={() => setOpenMenu((m) => (m === 'discipline' ? null : 'discipline'))}
          >
            <span>{discipline}</span>
            <CaretDown />
          </button>

          {openMenu === 'discipline' && (
            <div className="filter-pill-menu" role="listbox" aria-label="Discipline">
              {disciplineOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  role="option"
                  aria-selected={discipline === opt}
                  className={`filter-pill-option${discipline === opt ? ' filter-pill-option-active' : ''}`}
                  onClick={() => pickDiscipline(opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>

        <span className="filter-pill-static">in</span>

        <div className="filter-pill-slot">
          <button
            type="button"
            className={`filter-pill-trigger${openMenu === 'domain' ? ' filter-pill-trigger-open' : ''}`}
            aria-expanded={openMenu === 'domain'}
            onClick={() => setOpenMenu((m) => (m === 'domain' ? null : 'domain'))}
          >
            <span>{domain}</span>
            <CaretDown />
          </button>

          {openMenu === 'domain' && (
            <div className="filter-pill-menu filter-pill-menu-right" role="listbox" aria-label="Domain">
              {domainOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  role="option"
                  aria-selected={domain === opt}
                  className={`filter-pill-option${domain === opt ? ' filter-pill-option-active' : ''}`}
                  onClick={() => pickDomain(opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default WorkFilterPill
