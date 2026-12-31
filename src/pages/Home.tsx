import React, { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useScrollRestore } from '../components/useScrollRestore'
import { usePlainBackground, usePlainBackgroundKey } from '../components/usePlainBackground'
import { useSectionScheme, type SchemeMap } from '../components/useSectionScheme'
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
import { openCoursework, type CourseworkId } from '../components/openCoursework'

// Each section's colour, in page order (Kian's choices, Dec 2026). Experience
// carries on About's peach, Awards and Skills Education's maroon (ASU's; Education
// alone is too short to hold a colour), and the footer Contact's black.
const SCHEMES: SchemeMap = [
  ['.hero-showcase', 'black'],
  ['#projects', 'periwinkle'],
  ['#about', 'peach'],
  ['#education', 'maroon'],
  ['#contact', 'black'],
]

function Home() {
  const location = useLocation()
  useScrollRestore()
  useSectionScheme(SCHEMES, usePlainBackground())
  usePlainBackgroundKey(true)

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

  return (
    <div className="home">
      <Navbar backgroundToggle />
      <main className="home-main">
        <HeroShowcase />
        <Projects />
        <About />
        <Experience />
        <Education />
        <Awards />
        <Proficiency />
        <Contact />
      </main>
      <Footer dark />
    </div>
  )
}

export default Home
