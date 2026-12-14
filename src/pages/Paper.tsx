import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ScrollButton from '../components/Scroll'
import ArrowOut from '../components/ArrowOut'
import LinkIcon from '../components/LinkIcon'
import HeadingAnchor from '../components/HeadingAnchor'
import NotFound from './NotFound'
import { useScrollRestore } from '../components/useScrollRestore'
import { useReadingProgress } from '../components/useReadingProgress'
import { useTheme } from '../components/useTheme'
import SurveyExplorer from '../components/SurveyExplorer'
import SurveyOutline from '../components/SurveyOutline'
import FigureCarousel from '../components/FigureCarousel'
import FigureChart from '../components/FigureChart'
import GitHubActivity from '../components/GitHubActivity'
import CurseForgeDownloads from '../components/CurseForgeDownloads'
import ProjectNav from '../components/ProjectNav'
import PdfModal, { withViewerParams } from '../components/PdfModal'
import { figureCarousels, papers } from '../content/papers'
import type { Block, CarouselFigure, PaperTable } from '../content/papers'
import { linkableIds, renderedSections } from '../content/paper-view'
import { paperTables } from '../content/tables'
import { paperCharts } from '../content/charts'
import { paperIntros } from '../content/intros'
import { works } from '../content/projects'
import Zoomable from '../components/Zoomable'
import './../styling/pages/Paper.css'

const QUANTITY = /^[~≈]?\$?[+\-\u2212]?\d[\d.,]*%?(\s+(billion|million|trillion))?$/i

function isQuantityColumn(rows: string[][], col: number) {
  const cells = rows.map((r) => r[col]).filter((c) => c && c.trim())
  return cells.length > 0 && cells.every((c) => QUANTITY.test(c.trim()))
}

function PaperTableBlock({ table }: { table: PaperTable }) {
  const numeric = table.columns.map((_, c) => c > 0 && isQuantityColumn(table.rows, c))

  return (
    <div className="paper-table-block">
      <div className="paper-table-scroll" tabIndex={0} role="group" aria-label={table.title}>
        <table className="paper-table">
          {table.title ? <caption className="paper-table-title">{table.title}</caption> : null}
          <thead>
            <tr>
              {table.columns.map((c, j) => (
                <th key={j} scope="col" className={numeric[j] ? 'paper-table-num' : undefined}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) =>
                  c === 0 ? (
                    <th key={c} scope="row">{cell}</th>
                  ) : (
                    <td key={c} className={numeric[c] ? 'paper-table-num' : undefined}>{cell}</td>
                  )
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.notes?.length ? (
        <div className="paper-table-notes">{table.notes.map(renderBlock)}</div>
      ) : null}
    </div>
  )
}

function groupFigures(
  blocks: Block[],
  labels: Record<string, string>,
  swap: Record<string, { src: string; width: number; height: number }> = {},
  plain = false
): Block[] {
  const out: Block[] = []
  const made = new Set<Block>()
  // Labels are keyed by the ORIGINAL src, so look them up before swapping.
  const slide = (f: Extract<Block, { type: 'figure' }>) => ({
    ...f,
    ...(swap[f.src] ?? {}),
    label: labels[f.src] ?? f.caption,
  })
  for (const b of blocks) {
    const last = out[out.length - 1]
    if (b.type === 'figure' && !paperTables[b.src] && !paperCharts[b.src] && last) {
      if (last.type === 'carousel' && made.has(last)) {
        last.figures.push(slide(b))
        continue
      }
      if (last.type === 'figure' && !paperTables[last.src] && !paperCharts[last.src]) {
        out.pop()
        const carousel: Block = {
          type: 'carousel',
          figures: [slide(last), slide(b)],
          plain,
        }
        made.add(carousel)
        out.push(carousel)
        continue
      }
    }
    out.push(b)
  }
  return out
}

function renderBlock(b: Block, i: number) {
  if (b.type === 'figure') {
    const table = paperTables[b.src]
    if (table) return <PaperTableBlock key={i} table={table} />

    const chart = paperCharts[b.src]
    if (chart) return <FigureChart key={i} chart={chart} caption={b.caption} />

    return (
      <figure key={i} className={`paper-figure${b.plain ? ' paper-figure-plain' : ''}`}>
        <Zoomable>
          <img
            src={b.src}
            alt={b.alt ?? b.caption ?? ''}
            width={b.width}
            height={b.height}
            loading="lazy"
            className={b.srcLight ? 'paper-img-dark' : undefined}
          />
          {b.srcLight ? (
            <img
              src={b.srcLight}
              alt={b.alt ?? b.caption ?? ''}
              width={b.width}
              height={b.height}
              loading="lazy"
              className="paper-img-light"
            />
          ) : null}
        </Zoomable>
        {b.caption ? <figcaption>{b.caption}</figcaption> : null}
      </figure>
    )
  }
  if (b.type === 'table') {
    return <PaperTableBlock key={i} table={b.table} />
  }
  if (b.type === 'surveyOutline') {
    return <SurveyOutline key={i} />
  }
  if (b.type === 'activity') {
    return <GitHubActivity key={i} />
  }
  if (b.type === 'downloads') {
    return <CurseForgeDownloads key={i} projectId={b.projectId} href={b.href} />
  }
  if (b.type === 'carousel') {
    return <FigureCarousel key={i} figures={b.figures} plain={b.plain} />
  }
  if (b.type === 'list') {
    const items = b.items.map((item, j) => <li key={j}>{item}</li>)
    return b.ordered ? (
      <ol key={i} className="paper-list paper-list-ordered">{items}</ol>
    ) : (
      <ul key={i} className={`paper-list${b.nested ? ' paper-list-nested' : ''}`}>{items}</ul>
    )
  }
  if (b.type === 'deflist') {
    return (
      <dl key={i} className="paper-deflist">
        {b.items.map((item, j) => (
          <React.Fragment key={j}>
            <dt>
              {item.href ? (
                <a href={item.href} target="_blank" rel="noopener noreferrer" className="paper-deflist-link">
                  {item.term}<ArrowOut />
                </a>
              ) : (
                item.term
              )}
            </dt>
            <dd>{item.detail}</dd>
          </React.Fragment>
        ))}
      </dl>
    )
  }
  if (b.type === 'h3') {
    return (
      <h3 key={i} id={b.id} className="paper-subheading">
        {b.text}
        {b.id ? <HeadingAnchor id={b.id} /> : null}
      </h3>
    )
  }
  if (b.type === 'quote') {
    return <blockquote key={i} className="paper-quote">{b.text}</blockquote>
  }
  return <p key={i} className="paper-para">{b.text}</p>
}

// Custom high-craft Swiss editorial graphics for the Barrett Honors Thesis,
// surfaced inline in the survey discussion right alongside the SurveyExplorer.
const THESIS_SURVEY_GRAPHICS: CarouselFigure[] = [
  {
    src: '/images/thesis/perception-gap.d9824d9b.webp',
    width: 1400,
    height: 880,
    label: 'Economic literacy breakdown by economics coursework background (Q7, Q8, Q11, Q9)',
  },
  {
    src: '/images/thesis/attitudes-cost.085f9ef7.webp',
    width: 1400,
    height: 880,
    label: 'Perceived everyday costs, trade attitudes, deficit views, and tariff effectiveness (Q10, Q12–Q14)',
  },
  {
    src: '/images/thesis/nlp-drivers.3333f91d.webp',
    width: 1400,
    height: 880,
    label: 'NLP classification of open-ended trade policy opinion drivers (Q16)',
  },
]

// Full Create Shipment UI views surfaced inline in the Results section
// (without editing the generated cs-capstone.ts module).
const CAPSTONE_UI_CAROUSEL: Block = {
  type: 'carousel',
  plain: true,
  figures: [
    {
      src: '/images/cs-capstone/create-shipment-filled.afbe2f7b.webp',
      width: 1986,
      height: 1146,
      label: 'Validated Create Shipment workflow ready to generate live carrier quotes',
    },
    {
      src: '/images/cs-capstone/create-shipment-form.608b9f9d.webp',
      width: 1996,
      height: 1151,
      label: 'Initial Create Shipment form with multi-carrier comparison (UPS, FedEx, USPS)',
    },
  ],
}

function decodeHash(hash: string): string {
  const raw = hash ? hash.slice(1) : ''
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}

function Paper() {
  const { slug } = useParams()
  const paper = slug ? papers[slug] : undefined
  const work = useMemo(
    () => (slug ? works.find((w) => w.to === `/projects/${slug}`) : undefined),
    [slug]
  )
  const { theme, switchTheme, isChecked } = useTheme()
  const location = useLocation()
  useScrollRestore()
  const progressRef = useReadingProgress()
  const [pdfModalSrc, setPdfModalSrc] = useState<string | null>(null)
  const [activeId, setActiveId] = useState<string>('')
  const fullReadRef = useRef<HTMLDivElement>(null)

  const sections = slug ? renderedSections(slug) : []
  const carouselCfg = slug ? figureCarousels[slug] : undefined
  const carouselSections = useMemo(
    () => new Set(carouselCfg?.sections ?? []),
    [carouselCfg]
  )
  const figureLabels = carouselCfg?.labels ?? {}

  const rawHash = decodeHash(location.hash)
  const targetHash = slug && rawHash && linkableIds(slug).has(rawHash) ? rawHash : ''

  const intro = slug ? paperIntros[slug] : undefined
  const isTextOnlyPage = slug === 'colophon'
  const isAcademicPaper = slug === 'thesis' || slug === 'basic-income'

  // Every visual project opens on the concise split view (1 main image on left +
  // short About/Abstract on right). Clicking the expand button — or arriving via
  // a deep-link hash — expands the full original inline reading layout below.
  const [expanded, setExpanded] = useState(() => Boolean(targetHash && targetHash !== 'intro'))

  useEffect(() => {
    setExpanded(Boolean(targetHash && targetHash !== 'intro'))
  }, [slug, targetHash])

  useLayoutEffect(() => {
    if (!targetHash) return
    const jump = () => document.getElementById(targetHash)?.scrollIntoView({ block: 'start' })
    jump()
    let cancelled = false
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts
    fonts?.ready.then(() => { if (!cancelled) jump() })
    return () => { cancelled = true }
  }, [location.key, targetHash, expanded])

  useEffect(() => {
    if (!paper) return
    document.title = `${paper.title} — Kian Javaheri`
    return () => { document.title = 'Kian Javaheri' }
  }, [paper])

  // Determine the 1 main image shown on the left of the initial split view
  const leadImage = useMemo(() => {
    if (!paper || !work || isTextOnlyPage) return null
    const src = work.heroSrc ?? intro?.figure?.src ?? work.image.src
    const srcLight = work.heroSrc ? work.heroSrcLight : work.image.srcLight
    const alt = intro?.figure?.alt ?? work.image.alt ?? paper.title
    const width = work.heroSrc ? undefined : (intro?.figure?.width ?? work.image.width)
    const height = work.heroSrc ? undefined : (intro?.figure?.height ?? work.image.height)
    return { src, srcLight, alt, width, height }
  }, [paper, work, intro, isTextOnlyPage])

  // Derive the concise About/Abstract shown on the right of the initial split view.
  // - Generated papers/posters use their explicit `paperIntros[slug]` entry.
  // - Hand-written project pages lift their first 1–2 opening paragraphs from
  //   `overview` so the short right-hand intro is never duplicated when expanded.
  const splitAbout = useMemo(() => {
    if (!paper || isTextOnlyPage) return null
    if (intro) {
      return {
        heading: intro.title,
        paragraphs: intro.paragraphs,
        liftedCount: 0,
      }
    }
    const overview = sections[0]
    if (!overview) return null
    const openingParas: string[] = []
    for (const b of overview.blocks) {
      if (b.type === 'p') {
        if (openingParas.length > 0 && b.text.trimEnd().endsWith(':')) break
        openingParas.push(b.text)
        if (openingParas.length >= 2) break
      } else if (openingParas.length > 0) {
        break
      }
    }
    if (!openingParas.length && work?.blurb) {
      openingParas.push(work.blurb)
    }
    return {
      heading: 'About',
      paragraphs: openingParas,
      liftedCount: openingParas.length,
    }
  }, [paper, intro, sections, work, isTextOnlyPage])

  // Prepare the sections rendered in the expanded full-read layout:
  // - Skip repeating the lead image if it already sits in the split hero above.
  // - Skip repeating the opening paragraphs already lifted into the split About.
  // - Group consecutive figures in configured carousel sections (cs-capstone Design).
  // - Insert the extra CS Capstone form screenshot in Results.
  const expandedSections = useMemo(() => {
    if (!paper || !slug || isTextOnlyPage) return []
    const liftedSet = new Set(splitAbout?.liftedCount ? splitAbout.paragraphs : [])

    return sections
      .map((s, sIdx) => {
        let blocks = s.blocks.filter((b) => {
          if (b.type === 'figure' && leadImage && b.src === leadImage.src) return false
          if (sIdx === 0 && b.type === 'p' && liftedSet.has(b.text)) return false
          return true
        })

        if (carouselSections.has(s.id)) {
          blocks = groupFigures(blocks, figureLabels, carouselCfg?.swap, carouselCfg?.plain)
        }

        if (slug === 'cs-capstone' && s.id === 'results') {
          blocks = [...blocks, CAPSTONE_UI_CAROUSEL]
        }

        return { ...s, blocks }
      })
      .filter((s) => s.blocks.length > 0 || Boolean(s.explorerHeading))
  }, [paper, slug, isTextOnlyPage, sections, splitAbout, leadImage, carouselSections, figureLabels, carouselCfg])

  // Track active TOC section while reading the expanded document
  useEffect(() => {
    if (!expanded || isTextOnlyPage || !expandedSections.length) return
    const ids = [
      ...expandedSections.map((s) => s.id),
      ...(paper?.references?.length ? ['references'] : []),
    ]
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el))
    if (!els.length) return

    const onScroll = () => {
      let current = els[0].id
      for (const el of els) {
        if (el.getBoundingClientRect().top <= 140) current = el.id
        else break
      }
      setActiveId(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [expanded, isTextOnlyPage, expandedSections, paper?.references])

  if (!paper) {
    return (
      <NotFound
        eyebrow="404"
        title="That paper doesn't exist"
        message="There's no reading page at this address. It may have been renamed, or the link may be out of date."
      />
    )
  }

  // Merge all homepage card links + page-level actions (deduplicated by href)
  const projectLinks: Array<{ label: string; href: string; icon?: string; isPdf?: boolean }> = []
  const seenHrefs = new Set<string>()
  for (const l of work?.links ?? []) {
    if (seenHrefs.has(l.href)) continue
    seenHrefs.add(l.href)
    projectLinks.push({ label: l.label, href: l.href, icon: l.icon, isPdf: l.icon === 'pdf' })
  }
  for (const a of paper.actions) {
    const href = a.pdfSrc ?? a.href
    if (!href || seenHrefs.has(href)) continue
    seenHrefs.add(href)
    const icon = a.pdfSrc
      ? 'pdf'
      : href.includes('github.com')
        ? 'github'
        : href.includes('curseforge.com')
          ? 'curseforge'
          : href.includes('lib.asu.edu')
            ? 'library'
            : undefined
    projectLinks.push({ label: a.label, href, icon, isPdf: Boolean(a.pdfSrc) })
  }

  // Adjacent visual projects for the bottom "More Work" strip
  const visualWorks = works.filter((w) => !w.wide)
  const vIdx = work ? visualWorks.findIndex((w) => w.to === work.to) : -1
  const moreWorks =
    vIdx !== -1 && visualWorks.length > 2
      ? [
          visualWorks[(vIdx - 1 + visualWorks.length) % visualWorks.length],
          visualWorks[(vIdx + 1) % visualWorks.length],
        ]
      : visualWorks.slice(0, 2)

  const headerChips = [
    paper.eyebrow,
    ...(work?.tags ?? []).filter((t) => t.toLowerCase() !== paper.eyebrow.toLowerCase()),
  ]

  const expandLabel = isAcademicPaper ? 'Read the full paper' : 'Read full overview'
  const collapseLabel = isAcademicPaper ? 'Collapse full paper' : 'Collapse full overview'

  const toggleExpanded = () => {
    setExpanded((prev) => {
      const next = !prev
      if (next) {
        requestAnimationFrame(() => {
          fullReadRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        })
      }
      return next
    })
  }

  return (
    <div className="paper" data-theme={theme}>
      {slug ? <ProjectNav slug={slug} /> : null}

      <Navbar switchTheme={switchTheme} isChecked={isChecked} progressRef={progressRef} />

      <main className="paper-inner">
        <header className="case-head">
          <h1 className="case-title">{paper.title}</h1>

          <div className="case-head-bar">
            <div className="case-head-left">
              {work?.blurb ? <p className="case-subtitle">{work.blurb}</p> : null}
              <div className="case-chips">
                {headerChips.map((chip) => (
                  <span key={chip} className="tag">{chip}</span>
                ))}
              </div>
            </div>

            {projectLinks.length > 0 && (
              <div className="case-head-right">
                <div className="case-head-links" aria-label="Project links">
                  {projectLinks.map((l) => (
                    <a
                      key={l.href}
                      href={l.isPdf ? withViewerParams(l.href) : l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="case-head-link"
                      onClick={
                        l.isPdf
                          ? (e) => {
                              if (window.innerWidth > 768) {
                                e.preventDefault()
                                setPdfModalSrc(l.href)
                              }
                            }
                          : undefined
                      }
                    >
                      {l.icon ? <LinkIcon kind={l.icon} /> : null}
                      <span>{l.label}</span>
                      <ArrowOut />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Colophon: clean text-only editorial page */}
        {isTextOnlyPage ? (
          <div className="colophon-page-body">
            <div className="colophon-prose">
              {sections.map((s) => (
                <section key={s.id} className="paper-section">
                  {s.blocks.map((b, i) => renderBlock(b, i))}
                </section>
              ))}
            </div>
            <dl className="case-meta-grid colophon-meta">
              <div className="case-meta-item">
                <dt>Category</dt>
                <dd>{paper.eyebrow}</dd>
              </div>
              {paper.meta.map((m) => (
                <div key={m.label} className="case-meta-item">
                  <dt>{m.label}</dt>
                  <dd>{m.value}</dd>
                </div>
              ))}
              {paper.actions.length > 0 && (
                <div className="case-meta-item case-meta-links">
                  <dt>Links</dt>
                  <dd>
                    {paper.actions.map((a) => (
                      <a
                        key={a.label}
                        href={a.pdfSrc ?? a.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="case-meta-link"
                      >
                        {a.label} <ArrowOut />
                      </a>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        ) : (
          <>
            {/* Initial Split View: 1 main image on the left + short About/Abstract on the right */}
            <section className="case-split-intro" aria-label="Project overview">
              {leadImage && (
                <div className="case-split-media">
                  <figure className="case-split-figure">
                    <Zoomable>
                      <img
                        src={leadImage.src}
                        alt={leadImage.alt}
                        width={leadImage.width}
                        height={leadImage.height}
                        loading="eager"
                        className={leadImage.srcLight ? 'paper-img-dark' : undefined}
                      />
                      {leadImage.srcLight ? (
                        <img
                          src={leadImage.srcLight}
                          alt={leadImage.alt}
                          width={leadImage.width}
                          height={leadImage.height}
                          loading="eager"
                          className="paper-img-light"
                        />
                      ) : null}
                    </Zoomable>
                  </figure>
                </div>
              )}

              <div className="case-split-about">
                {splitAbout && (
                  <div className="case-split-copy">
                    <h2 id="intro" className="case-split-heading">
                      {splitAbout.heading}
                      <HeadingAnchor id="intro" />
                    </h2>
                    {splitAbout.paragraphs.map((text, i) => (
                      <p key={i} className="paper-para">{text}</p>
                    ))}
                  </div>
                )}

                {expandedSections.length > 0 && (
                  <div className="case-split-cta">
                    <button
                      type="button"
                      className="paper-expand-btn"
                      aria-expanded={expanded}
                      onClick={toggleExpanded}
                    >
                      <span>{expanded ? collapseLabel : expandLabel}</span>
                      <span className="case-expand-glyph" aria-hidden="true">
                        {expanded ? '−' : '+'}
                      </span>
                    </button>
                  </div>
                )}

                <dl className="case-meta-grid">
                  <div className="case-meta-item">
                    <dt>Category</dt>
                    <dd>{paper.eyebrow}</dd>
                  </div>
                  {paper.meta.map((m) => (
                    <div key={m.label} className="case-meta-item">
                      <dt>{m.label}</dt>
                      <dd>{m.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>

            {/* Expanded Full Inline Read (original reading layout: figures, charts,
                tables, and explorers appear inline right after their paragraphs) */}
            {expanded && (
              <div ref={fullReadRef} className="paper-layout paper-full-read">
                <nav className="paper-toc" aria-label="Contents">
                  <span className="paper-toc-label">Contents</span>
                  {expandedSections.map((s) => (
                    <a
                      key={s.id}
                      href={`#${s.id}`}
                      className={`paper-toc-link${activeId === s.id ? ' paper-toc-active' : ''}`}
                      onClick={(e) => {
                        e.preventDefault()
                        document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }}
                    >
                      {s.title}
                    </a>
                  ))}
                  {paper.references?.length ? (
                    <a
                      href="#references"
                      className={`paper-toc-link${activeId === 'references' ? ' paper-toc-active' : ''}`}
                      onClick={(e) => {
                        e.preventDefault()
                        document.getElementById('references')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }}
                    >
                      References
                    </a>
                  ) : null}
                </nav>

                <article className="paper-article">
                  {expandedSections.map((s) => (
                    <section
                      key={s.id}
                      className={`paper-section${s.id === 'references' ? ' paper-section-references' : ''}`}
                    >
                      <h2 id={s.id} className="paper-section-title">
                        {s.title}
                        <HeadingAnchor id={s.id} />
                      </h2>
                      {s.blocks.map((b, i) => renderBlock(b, i))}
                      {slug === 'thesis' && s.explorerHeading ? (
                        <FigureCarousel figures={THESIS_SURVEY_GRAPHICS} plain />
                      ) : null}
                      {s.explorerHeading ? (
                        <SurveyExplorer heading={s.explorerHeading} />
                      ) : null}
                    </section>
                  ))}

                  {paper.references?.length ? (
                    <section className="paper-section">
                      <h2 id="references" className="paper-section-title">
                        References
                        <HeadingAnchor id="references" />
                      </h2>
                      <ul className="paper-references">
                        {paper.references.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </section>
                  ) : null}
                </article>
              </div>
            )}
          </>
        )}

        <section className="case-more" aria-label="More work">
          <div className="case-more-header">
            <h2 className="case-more-title">More Work</h2>
            <Link to="/#projects" className="case-more-all">
              All Work <ArrowOut />
            </Link>
          </div>
          <div className="case-more-grid">
            {moreWorks.map((w) => (
              <Link key={w.to} to={w.to} className="case-more-card">
                <div className="case-more-media">
                  <img
                    src={w.image.src}
                    alt={w.image.alt}
                    loading="lazy"
                    className={w.image.srcLight ? 'paper-img-dark' : undefined}
                  />
                  {w.image.srcLight ? (
                    <img
                      src={w.image.srcLight}
                      alt={w.image.alt}
                      loading="lazy"
                      className="paper-img-light"
                    />
                  ) : null}
                </div>
                <span className="case-more-dir">{w.disciplines?.[0] ?? 'Project'}</span>
                <span className="case-more-name">{w.title}</span>
                <span className="case-more-blurb">{w.blurb}</span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      {pdfModalSrc && <PdfModal src={pdfModalSrc} onClose={() => setPdfModalSrc(null)} />}

      <Footer />
      <ScrollButton />
    </div>
  )
}

export default Paper
