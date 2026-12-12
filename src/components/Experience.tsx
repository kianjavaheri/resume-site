import React from 'react'
import Tags from './Tags'
import { useClampedExpand } from './useClampedExpand'
import './../styling/Experience.css'

interface ExpRowProps {
  company: string
  date: string
  logo?: string
  role: string
  tags?: string[]
  children: React.ReactNode
}

function ExpRow({ company, date, logo, role, tags, children }: ExpRowProps) {
  const { innerRef, expanded, canExpand, toggle, style, clampClass } = useClampedExpand()

  return (
    <article
      className={`exp-row${canExpand ? ' exp-row-expandable' : ''}`}
      onClick={canExpand ? toggle : undefined}
    >
      <div className="exp-row-meta">
        <div className="exp-org">
          <div className="exp-logo">
            {logo ? (
              <img src={logo} className="exp-org-logo" alt="" />
            ) : (
              <span className="exp-logo-mono" aria-hidden="true">{company.charAt(0)}</span>
            )}
          </div>
          <div className="exp-org-text">
            <h3 className="exp-company">{company}</h3>
            <span className="exp-date">{date}</span>
          </div>
        </div>
      </div>

      <div className="exp-row-body">
        <div className="exp-role-header">
          <p className="exp-role">{role}</p>
          {canExpand && (
            <button
              type="button"
              className="exp-toggle-btn"
              aria-expanded={expanded}
              onClick={(e) => {
                e.stopPropagation()
                toggle()
              }}
            >
              <span>{expanded ? 'Less' : 'Details'}</span>
              <span className="exp-toggle-glyph" aria-hidden="true">
                {expanded ? '−' : '+'}
              </span>
            </button>
          )}
        </div>

        <div className={clampClass} style={style}>
          <div ref={innerRef} className="exp-details">
            {children}
          </div>
        </div>

        {tags && tags.length > 0 && (
          <div className="exp-tags-wrap">
            <Tags tags={tags} />
          </div>
        )}
      </div>
    </article>
  )
}

function Experience() {
  return (
    <section id="experience" className="editorial-section">
      <div className="site-container">
        <header className="editorial-section-header">
          <h2 className="editorial-section-title">Experience</h2>
        </header>

        <div className="exp-list">
          {/* Incoming role — not started, no bullets or tags */}
          <ExpRow
            company="Veeva Systems"
            date="Starts Feb 2027"
            logo="/svgs/veeva.svg"
            role="Associate Software Engineer"
          >
            <p className="exp-desc">
              Incoming at the Pleasanton, California office.
            </p>
          </ExpRow>

          <ExpRow
            company="Sandia National Laboratories"
            date="May 2023 – Aug 2024"
            logo="/svgs/sandia.svg"
            role="R&D Bioresource and Environment Security Year-round Intern"
            tags={['Python', 'Pandas', 'QGIS', 'Optimization', 'Geospatial Data']}
          >
            <p className="exp-desc">
              I built a standalone tool that optimizes cash flow for bioresource systems, plus a QGIS plugin
              mapping county-dependent feedstock — the fuel for energy conversion — so users can trial different
              U.S. counties and see how energy prices affect project cash flow. I worked closely with my mentor
              and presented milestones and findings throughout.
            </p>
            <ul className="exp-bullets">
              <li>Led and designed a standalone optimization tool in Python that ingests operational data across multiple bioresource systems and maximizes projected cash flow via configurable optimization algorithms.</li>
              <li>Created and validated shapefile datasets, then engineered a companion QGIS plugin in Python that connects to the optimization tool via an internal API, letting users gauge how different feedstock locations affect profit yields.</li>
            </ul>
          </ExpRow>

          <ExpRow
            company="Arizona State University"
            date="May 2025 – May 2026"
            logo="/svgs/asu.svg"
            role="Junior Researcher @ Hanemann Lab"
            tags={['Python', 'Selenium', 'OCR', 'Web Scraping']}
          >
            <p className="exp-desc">
              Supervised by Professor Michael Hanemann, I built a Selenium scraper that collects annual reports
              from the Arizona Department of Water Resources (ADWR), then OCR scripts that parse them into clean
              CSVs for econometric analysis.
            </p>
            <ul className="exp-bullets">
              <li>Automated large-scale document retrieval from the ADWR using Selenium WebDriver, eliminating manual collection across hundreds of annual reports.</li>
              <li>Built OCR extraction pipelines to parse and structure tabular data from scanned PDFs, producing clean, analysis-ready datasets for econometric modeling.</li>
            </ul>
          </ExpRow>

          <ExpRow
            company="Arizona State University"
            date="Aug 2023 – May 2024"
            logo="/svgs/asu.svg"
            role="Teaching Assistant"
            tags={['Data Structures', 'Algorithms', 'Teaching']}
          >
            <div className="exp-ta-rows">
              <div className="exp-ta-row">
                <span className="exp-ta-course">CSE 310 — Data Structures &amp; Algorithms</span>
                <p className="exp-ta-prof">Prof. Xuerong Feng</p>
                <ul className="exp-bullets">
                  <li>Led exam review sessions on red-black trees, dynamic programming, and minimum spanning tree algorithms (Kruskal's and Prim's).</li>
                  <li>Held 5+ office hours per week, guiding students through coding assignments and algorithm design challenges.</li>
                </ul>
              </div>
              <div className="exp-ta-row">
                <span className="exp-ta-course">FSE 150 — Intro to Grand Challenges</span>
                <p className="exp-ta-prof">Prof. Amy Trowbridge</p>
                <ul className="exp-bullets">
                  <li>Facilitated weekly engineering discussions for a class of ~30, reinforcing interdisciplinary thinking within an engineering context.</li>
                </ul>
              </div>
            </div>
          </ExpRow>
        </div>
      </div>
    </section>
  )
}

export default Experience
