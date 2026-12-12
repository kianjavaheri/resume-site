import React, { useEffect, useRef, useState } from 'react'
import './../styling/Education.css'
import './../styling/components/Courses.css'
import { cseCourses, ecnCourses, type Course } from '../content/courses'
import { COURSEWORK_EVENT, type CourseworkId } from './openCoursework'

const Coursework = React.forwardRef<
  HTMLDivElement,
  { label: string; courses: Course[]; open: boolean; onToggle: () => void }
>(function Coursework({ label, courses, open, onToggle }, ref) {
  return (
    <div ref={ref} className={`coursework-block${open ? ' coursework-open' : ''}`}>
      <button
        type="button"
        className="coursework-header"
        aria-expanded={open}
        onClick={onToggle}
      >
        <span className="coursework-label">
          <span className="coursework-title">{label} Coursework</span>
          <span className="coursework-sub">{courses.length} courses</span>
        </span>
        <span className="coursework-toggle-pill" aria-hidden="true">
          {open ? 'Hide −' : 'View +'}
        </span>
      </button>

      <div className="section-body-wrapper">
        <div className="section-body-inner">
          <div className="courses-grid">
            {courses.map((c) => (
              <div key={c.code} className="course-item">
                <span className="course-code">{c.code}</span>
                <span className="course-name">{c.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
})

function Education() {
  const [courseworkOpen, setCourseworkOpen] = useState<Record<CourseworkId, boolean>>({
    cs: false,
    econ: false,
  })
  const blockRefs = {
    cs: useRef<HTMLDivElement>(null),
    econ: useRef<HTMLDivElement>(null),
  }

  const toggleCoursework = (id: CourseworkId) =>
    setCourseworkOpen((o) => ({ ...o, [id]: !o[id] }))

  useEffect(() => {
    let settle: number | undefined
    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<CourseworkId>).detail
      setCourseworkOpen((o) => ({ ...o, [id]: true }))
      const scroll = () =>
        blockRefs[id].current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      requestAnimationFrame(scroll)
      window.clearTimeout(settle)
      settle = window.setTimeout(scroll, 400)
    }
    window.addEventListener(COURSEWORK_EVENT, onOpen)
    return () => {
      window.removeEventListener(COURSEWORK_EVENT, onOpen)
      window.clearTimeout(settle)
    }
  }, [])

  return (
    <section id="education" className="editorial-section">
      <div className="site-container">
        <header className="editorial-section-header">
          <h2 className="editorial-section-title">Education</h2>
        </header>

        <div className="edu-entry">
          <div className="edu-meta-col">
            <div className="edu-brand">
              <div className="edu-logo-box">
                <img src="/svgs/asu.svg" alt="Arizona State University" className="edu-logo" />
              </div>
              <div>
                <h3 className="edu-institution">Arizona State University</h3>
                <p className="edu-location">Tempe, AZ</p>
                <p className="edu-date">Aug 2022 – May 2026</p>
              </div>
            </div>
          </div>

          <div className="edu-detail-col">
            <p className="edu-college">Barrett, The Honors College</p>
            <div className="edu-degrees">
              <p className="edu-degree">B.S. Computer Science</p>
              <p className="edu-degree">B.S. Economics</p>
            </div>
            <p className="edu-honors">Summa Cum Laude · GPA: 3.93</p>

            <div className="edu-coursework">
              <Coursework
                ref={blockRefs.cs}
                label="Computer Science"
                courses={cseCourses}
                open={courseworkOpen.cs}
                onToggle={() => toggleCoursework('cs')}
              />
              <Coursework
                ref={blockRefs.econ}
                label="Economics"
                courses={ecnCourses}
                open={courseworkOpen.econ}
                onToggle={() => toggleCoursework('econ')}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Education
