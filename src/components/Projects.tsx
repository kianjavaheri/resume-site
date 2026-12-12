import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import LinkIcon from './LinkIcon'
import ArrowOut from './ArrowOut'
import PdfModal, { withViewerParams } from './PdfModal'
import { works } from '../content/projects'
import type { WorkProps } from '../content/projects'
import type { DisciplineFilter, DomainFilter } from './WorkFilterPill'
import './../styling/components/Projects.css'

interface ProjectsProps {
  discipline?: DisciplineFilter
  domain?: DomainFilter
  onResetFilters?: () => void
}

function WorkTile({
  image,
  to,
  wip,
  release,
  title,
  navLabel,
  blurb,
  tags,
  links,
  onOpenPdf,
}: WorkProps & { onOpenPdf: (src: string) => void }) {
  const live = links?.some((l) => l.icon === 'site') ?? false

  return (
    <article className="work-tile">
      <Link to={to} className="work-tile-main">
        <div className="work-tile-media">
          <img
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            loading="lazy"
            className={`work-tile-img${image.srcLight ? ' work-tile-img-dark' : ''}`}
          />
          {image.srcLight && (
            <img
              src={image.srcLight}
              alt={image.alt}
              width={image.width}
              height={image.height}
              loading="lazy"
              className="work-tile-img work-tile-img-light"
            />
          )}
        </div>

        <div className="work-tile-copy">
          <div className="work-tile-head">
            <h3 className="work-tile-title">{title}</h3>
            {(live || release || wip) && (
              <span className="work-tile-badges">
                {live && <span className="work-badge work-badge-live">Live</span>}
                {release && <span className="work-badge work-badge-release">{release}</span>}
                {wip && <span className="work-badge work-badge-wip">WIP</span>}
              </span>
            )}
          </div>
          <p className="work-tile-blurb">{blurb}</p>
        </div>
      </Link>

      <div className="work-tile-foot">
        {tags && tags.length > 0 && (
          <div className="work-tile-tags">
            {tags.slice(0, 4).map((t) => (
              <span key={t} className="work-tile-tag">{t}</span>
            ))}
          </div>
        )}
        <div className="work-tile-actions">
          <div className="work-tile-links">
            {links?.map((l) => (
              <a
                key={l.label}
                href={l.icon === 'pdf' ? withViewerParams(l.href) : l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="work-tile-icon-link"
                aria-label={`${l.label} — ${navLabel ?? title}`}
                title={l.label}
                onClick={
                  l.icon === 'pdf'
                    ? (e) => {
                        if (window.innerWidth > 768) {
                          e.preventDefault()
                          onOpenPdf(l.href)
                        }
                      }
                    : undefined
                }
              >
                <LinkIcon kind={l.icon} />
              </a>
            ))}
          </div>
          <Link to={to} className="work-tile-go" aria-hidden="true" tabIndex={-1}>
            <ArrowOut />
          </Link>
        </div>
      </div>
    </article>
  )
}

function Projects({
  discipline = 'All Work',
  domain = 'All Areas',
  onResetFilters,
}: ProjectsProps) {
  const [pdf, setPdf] = useState<string | null>(null)

  const gridWorks = works.filter((w) => !w.wide)
  const wideWorks = works.filter((w) => w.wide)

  const isFiltered = discipline !== 'All Work' || domain !== 'All Areas'

  const filtered = gridWorks.filter((w) => {
    const matchDiscipline =
      discipline === 'All Work' || (w.disciplines?.includes(discipline) ?? false)
    const matchDomain =
      domain === 'All Areas' || (w.domains?.includes(domain) ?? false)
    return matchDiscipline && matchDomain
  })

  return (
    <section id="projects" className="work-band">
      <div className="site-container">
        <header className="work-band-header">
          <h2 className="work-band-title">Selected Work</h2>
          <p className="work-band-intro">
            Software systems, machine learning models, and empirical economics research — built
            across backend infrastructure, client-side web and mobile applications, and academic
            policy studies at Arizona State University and independently.
          </p>

          {isFiltered && (
            <div className="work-filter-status">
              <span>
                Showing {filtered.length} of {gridWorks.length} projects
                {discipline !== 'All Work' ? ` · ${discipline}` : ''}
                {domain !== 'All Areas' ? ` · ${domain}` : ''}
              </span>
              {onResetFilters && (
                <button type="button" className="work-filter-reset" onClick={onResetFilters}>
                  Show all
                </button>
              )}
            </div>
          )}
        </header>

        {/* Pentagram-inspired pure black gallery tray inside the matte charcoal band */}
        <div className="work-gallery-tray">
          {filtered.length > 0 ? (
            <div className="work-grid">
              {filtered.map((w) => (
                <WorkTile key={w.to} {...w} onOpenPdf={setPdf} />
              ))}
            </div>
          ) : (
            <div className="work-empty">
              <p>No projects match that exact pairing.</p>
              {onResetFilters && (
                <button type="button" className="work-filter-reset" onClick={onResetFilters}>
                  Reset filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Colophon footnote strip below the gallery tray */}
        {wideWorks.map((w) => (
          <div key={w.to} className="work-colophon-row">
            <Link to={w.to} className="work-colophon-link">
              <div className="work-colophon-text">
                <span className="work-colophon-label">Colophon</span>
                <span className="work-colophon-title">{w.title}</span>
                <span className="work-colophon-blurb">{w.blurb}</span>
              </div>
              <span className="work-colophon-arrow">
                Read notes <ArrowOut />
              </span>
            </Link>
          </div>
        ))}
      </div>

      {pdf && <PdfModal src={pdf} onClose={() => setPdf(null)} />}
    </section>
  )
}

export default Projects
