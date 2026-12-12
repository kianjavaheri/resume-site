import React, { useLayoutEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useTheme } from '../components/useTheme'
import { useScrollRestore } from '../components/useScrollRestore'
import './../styling/pages/Home.css'

import Navbar from '../components/Navbar'
import HeroShowcase from '../components/HeroShowcase'
import Projects from '../components/Projects'
import About from '../components/About'
import Experience from '../components/Experience'
import Education from '../components/Education'
import Awards from '../components/Awards'
import Proficiency from '../components/Proficiency'
import Contact from '../components/Contact'
import Footer from '../components/Footer'
import ScrollButton from '../components/Scroll'
import WorkFilterPill, {
  type DisciplineFilter,
  type DomainFilter,
} from '../components/WorkFilterPill'
import { openCoursework, type CourseworkId } from '../components/openCoursework'

function Home() {
  const { theme, switchTheme, isChecked } = useTheme()
  const location = useLocation()
  useScrollRestore()

  const [discipline, setDiscipline] = useState<DisciplineFilter>('All Work')
  const [domain, setDomain] = useState<DomainFilter>('All Areas')

  useLayoutEffect(() => {
    const state = location.state as { focus?: string; coursework?: CourseworkId } | null
    if (!state?.focus) return
    const jump = () => {
      if (state.coursework) {
        openCoursework(state.coursework)
      } else {
        document.getElementById(state.focus!)?.scrollIntoView()
      }
    }
    jump()
    let cancelled = false
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts
    fonts?.ready.then(() => { if (!cancelled) jump() })
    return () => { cancelled = true }
  }, [location.key, location.state])

  const scrollToWork = () => {
    const el = document.getElementById('projects')
    if (!el) return
    const rect = el.getBoundingClientRect()
    // Only scroll if Selected Work isn't already prominently in view
    if (rect.top > window.innerHeight * 0.45 || rect.bottom < 120) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleDiscipline = (val: DisciplineFilter) => {
    setDiscipline(val)
    scrollToWork()
  }

  const handleDomain = (val: DomainFilter) => {
    setDomain(val)
    scrollToWork()
  }

  const resetFilters = () => {
    setDiscipline('All Work')
    setDomain('All Areas')
  }

  return (
    <div className="home" data-theme={theme}>
      <Navbar switchTheme={switchTheme} isChecked={isChecked} />
      <main className="home-main">
        <HeroShowcase />
        <Projects
          discipline={discipline}
          domain={domain}
          onResetFilters={resetFilters}
        />
        <About />
        <Experience />
        <Education />
        <Awards />
        <Proficiency />
        <Contact />
      </main>
      <Footer dark />
      <WorkFilterPill
        discipline={discipline}
        domain={domain}
        onChangeDiscipline={handleDiscipline}
        onChangeDomain={handleDomain}
      />
      <ScrollButton />
    </div>
  )
}

export default Home
