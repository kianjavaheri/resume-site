import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useTheme } from '../components/useTheme'
import { works } from '../content/projects'
import './../styling/pages/Paper.css'

function NotFound({
  eyebrow = '404',
  title = 'Page not found',
  message = "That address doesn't lead anywhere on this site — it may have been mistyped, or a link to it may be out of date.",
}: {
  eyebrow?: string
  title?: string
  message?: string
}) {
  const { theme, switchTheme, isChecked } = useTheme()

  useEffect(() => {
    document.title = `${title} — Kian Javaheri`
    return () => {
      document.title = 'Kian Javaheri'
    }
  }, [title])

  return (
    <div className="paper" data-theme={theme}>
      <Navbar switchTheme={switchTheme} isChecked={isChecked} />

      <main className="paper-inner">
        <header className="case-head">
          <p className="paper-eyebrow">{eyebrow}</p>
          <h1 className="case-title">{title}</h1>
        </header>

        <div className="notfound-body">
          <p className="paper-para">{message}</p>

          <p className="notfound-label">Somewhere to go instead</p>
          <nav className="notfound-links" aria-label="Elsewhere on this site">
            <Link to="/">Home</Link>
            {works.map((w) => (
              <Link key={w.to} to={w.to}>
                {w.navLabel ?? w.title}
              </Link>
            ))}
          </nav>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default NotFound
