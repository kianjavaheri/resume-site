import React from 'react'
import { Link } from 'react-router-dom'
import './../styling/components/Footer.css'

interface FooterProps {
  dark?: boolean
}

function Footer({ dark = false }: FooterProps) {
  return (
    <footer className={`site-footer${dark ? ' site-footer-dark' : ''}`}>
      <div className="site-container site-footer-inner">
        <Link to="/" className="footer-wordmark">
          Kian Javaheri
        </Link>
        <div className="footer-right">
          <Link to="/projects/colophon" className="footer-link">
            Colophon
          </Link>
          <span className="footer-meta">©︎ {new Date().getFullYear()} Kian Javaheri</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
