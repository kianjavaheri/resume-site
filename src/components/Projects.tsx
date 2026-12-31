import React from 'react'
import { Link } from 'react-router-dom'
import LinkIcon from './LinkIcon'
import ArrowOut from './ArrowOut'
import { works } from '../content/projects'
import { pdfHref } from '../util/pdfHref'
import type { WorkProps } from '../content/projects'
import './../styling/components/Projects.css'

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
}: WorkProps) {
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
            className="work-tile-img"
          />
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
                href={l.icon === 'pdf' ? pdfHref(l.href) : l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="work-tile-icon-link"
                aria-label={`${l.label} — ${navLabel ?? title}`}
                title={l.label}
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

function Projects() {
  const gridWorks = works.filter((w) => !w.wide)
  const wideWorks = works.filter((w) => w.wide)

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
        </header>

        {/* Pentagram-inspired pure black gallery tray inside the matte charcoal band */}
        <div className="work-gallery-tray">
          <div className="work-grid">
            {gridWorks.map((w) => (
              <WorkTile key={w.to} {...w} />
            ))}
          </div>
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
    </section>
  )
}

export default Projects
