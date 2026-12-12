import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react'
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
import FigureChart from '../components/FigureChart'
import GitHubActivity from '../components/GitHubActivity'
import CurseForgeDownloads from '../components/CurseForgeDownloads'
import ProjectNav from '../components/ProjectNav'
import PdfModal, { withViewerParams } from '../components/PdfModal'
import { figureCarousels, papers } from '../content/papers'
import type { Block, PaperTable } from '../content/papers'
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
        <div className="paper-table-notes">{table.notes.map(renderTextBlock)}</div>
      ) : null}
    </div>
  )
}

function renderTextBlock(b: Block, i: number) {
  if (b.type === 'figure') {
    // Rebuilt HTML tables stay inline in the reading text
    const table = paperTables[b.src]
    if (table) return <PaperTableBlock key={i} table={table} />
    // Pictures and charts live in the unpacked visual stream on the left
    return null
  }
  if (b.type === 'carousel' || b.type === 'downloads') {
    // Unpacked into the visual stream on the left
    return null
  }
  if (b.type === 'table') {
    return <PaperTableBlock key={i} table={b.table} />
  }
  if (b.type === 'activity') {
    return <GitHubActivity key={i} />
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

interface GalleryItem {
  key: string
  kind: 'image' | 'chart' | 'explorer' | 'downloads' | 'table'
  src?: string
  srcLight?: string
  alt?: string
  caption?: string
  plain?: boolean
  width?: number
  height?: number
  chartKey?: string
  explorerHeading?: string
  projectId?: number
  href?: string
  table?: PaperTable
}

// Curated high-craft editorial graphics for the Barrett Honors Thesis
const THESIS_EDITORIAL_VISUALS: GalleryItem[] = [
  {
    key: 'thesis-cover',
    kind: 'image',
    src: '/images/projects/thesis-survey.65e848f6.webp',
    alt: 'Editorial summary of the Barrett Honors Thesis trade policy survey findings (N = 84)',
    caption: 'Headline survey findings: tariff incidence, pass-through, trade sentiment, and EV tariff awareness',
    plain: true,
    width: 1600,
    height: 900,
  },
  {
    key: 'thesis-gap',
    kind: 'image',
    src: '/images/thesis/perception-gap.d9824d9b.webp',
    alt: 'Economic literacy breakdown comparing respondents with and without economics coursework across Q7, Q8, Q11, and Q9',
    caption: 'Economic literacy breakdown by economics coursework background (Q7, Q8, Q11, Q9)',
    plain: true,
    width: 1400,
    height: 880,
  },
  {
    key: 'thesis-attitudes',
    kind: 'image',
    src: '/images/thesis/attitudes-cost.085f9ef7.webp',
    alt: 'Public sentiment stacked bar breakdown across everyday costs, international trade, trade deficits, and tariff job protection',
    caption: 'Perceived everyday costs, trade attitudes, deficit views, and tariff effectiveness (Q10, Q12–Q14)',
    plain: true,
    width: 1400,
    height: 880,
  },
  {
    key: 'thesis-nlp',
    kind: 'image',
    src: '/images/thesis/nlp-drivers.3333f91d.webp',
    alt: 'NLP classification of open-ended trade policy opinion drivers across full sample and demographic subgroups',
    caption: 'NLP classification of open-ended trade policy opinion drivers (Q16)',
    plain: true,
    width: 1400,
    height: 880,
  },
]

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

  const sections = slug ? renderedSections(slug) : []
  const figureLabels = (slug ? figureCarousels[slug]?.labels : undefined) ?? {}

  const rawHash = decodeHash(location.hash)
  const targetHash = slug && rawHash && linkableIds(slug).has(rawHash) ? rawHash : ''

  const intro = slug ? paperIntros[slug] : undefined
  const isTextOnlyPage = slug === 'colophon'

  // Opening a deep link (#results, #accuracy, etc.) automatically opens the full write-up
  const [aboutOpen, setAboutOpen] = useState(() => Boolean(targetHash))
  const [expanded, setExpanded] = useState(() => Boolean(targetHash))
  const showFull = !intro?.gated || expanded

  useEffect(() => {
    setAboutOpen(Boolean(targetHash))
    setExpanded(Boolean(targetHash))
  }, [slug, targetHash])

  useLayoutEffect(() => {
    if (!targetHash) return
    const jump = () => document.getElementById(targetHash)?.scrollIntoView({ block: 'start' })
    jump()
    let cancelled = false
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts
    fonts?.ready.then(() => { if (!cancelled) jump() })
    return () => { cancelled = true }
  }, [location.key, targetHash, aboutOpen, showFull])

  useEffect(() => {
    if (!paper) return
    document.title = `${paper.title} — Kian Javaheri`
    return () => { document.title = 'Kian Javaheri' }
  }, [paper])

  // Build the unpacked top-to-bottom visual gallery for the project
  const galleryItems = useMemo<GalleryItem[]>(() => {
    if (!paper || !slug || isTextOnlyPage) return []
    const items: GalleryItem[] = []
    const seen = new Set<string>()

    const pushImage = (item: Omit<GalleryItem, 'kind'>) => {
      if (!item.src || seen.has(item.src)) return
      seen.add(item.src)
      items.push({ ...item, kind: 'image' })
    }

    if (slug === 'thesis') {
      // Lead with the 4 custom high-craft Swiss editorial survey graphics
      for (const v of THESIS_EDITORIAL_VISUALS) {
        items.push(v)
        if (v.src) seen.add(v.src)
      }
      // Followed by the interactive inline SVG charts and interactive SurveyExplorer
      for (const s of sections) {
        for (const b of s.blocks) {
          if (b.type === 'figure' && paperCharts[b.src] && !seen.has(b.src)) {
            seen.add(b.src)
            items.push({
              key: `chart-${b.src}`,
              kind: 'chart',
              chartKey: b.src,
              caption: b.caption,
            })
          }
        }
        if (s.explorerHeading) {
          items.push({
            key: `explorer-${s.id}`,
            kind: 'explorer',
            explorerHeading: s.explorerHeading,
          })
        }
      }
      return items
    }

    // Lead with the hero cover / intro figure when not already first in sections
    const leadSrc = work?.heroSrc ?? intro?.figure?.src ?? work?.image.src
    const leadSrcLight = work?.heroSrc ? work.heroSrcLight : work?.image.srcLight
    const leadAlt = intro?.figure?.alt ?? work?.image.alt ?? paper.title
    const leadPlain =
      slug === 'rerack' ||
      slug === 'basic-income' ||
      slug === 'material-boxes' ||
      slug === 'rental-prices' ||
      slug === 'cs-capstone'

    if (leadSrc && slug !== 'material-boxes' && slug !== 'rental-prices') {
      pushImage({
        key: `lead-${leadSrc}`,
        src: leadSrc,
        srcLight: leadSrcLight,
        alt: leadAlt,
        caption:
          slug === 'cs-capstone'
            ? 'Create Shipment flow — validated addresses, package specifications, and carrier selection ready to fetch rates'
            : undefined,
        plain: leadPlain,
        width: slug === 'cs-capstone' ? work?.image.width : undefined,
        height: slug === 'cs-capstone' ? work?.image.height : undefined,
      })
    }

    if (slug === 'cs-capstone') {
      pushImage({
        key: 'capstone-empty-form',
        src: '/images/cs-capstone/create-shipment-form.882602de.webp',
        alt: 'Initial Create Shipment form showing Ship From, Ship To, Package Details, Advanced Shipping Options, carrier selection for UPS, FedEx, and USPS, and the Rates panel',
        caption: 'Initial Create Shipment layout with multi-carrier comparison (UPS, FedEx, USPS)',
        plain: true,
        width: 2000,
        height: 1155,
      })
    }

    // Unpack every visual block (figures, carousels, charts, downloads) top-to-bottom
    for (const s of sections) {
      for (const b of s.blocks) {
        if (b.type === 'downloads') {
          items.push({
            key: `dl-${b.projectId}`,
            kind: 'downloads',
            projectId: b.projectId,
            href: b.href,
          })
        } else if (b.type === 'figure') {
          if (paperTables[b.src]) continue
          if (paperCharts[b.src]) {
            if (!seen.has(b.src)) {
              seen.add(b.src)
              items.push({
                key: `chart-${b.src}`,
                kind: 'chart',
                chartKey: b.src,
                caption: b.caption,
              })
            }
            continue
          }
          pushImage({
            key: `fig-${b.src}`,
            src: b.src,
            srcLight: b.srcLight,
            alt: b.alt ?? b.caption ?? '',
            caption: figureLabels[b.src] ?? b.caption,
            plain: b.plain,
            width: b.width,
            height: b.height,
          })
        } else if (b.type === 'carousel') {
          for (const fig of b.figures) {
            pushImage({
              key: `car-${fig.src}`,
              src: fig.src,
              srcLight: fig.srcLight,
              alt: fig.label ?? '',
              caption: fig.label,
              plain: b.plain,
              width: fig.width,
              height: fig.height,
            })
          }
        }
      }
      if (s.explorerHeading) {
        items.push({
          key: `explorer-${s.id}`,
          kind: 'explorer',
          explorerHeading: s.explorerHeading,
        })
      }
    }

    // For single-image modeling projects like rental-prices, include its key summary tables in the visual stream
    if (slug === 'rental-prices') {
      for (const s of sections) {
        for (const b of s.blocks) {
          if (b.type === 'table' && b.table.columns[0] === 'Model') {
            items.push({
              key: `tbl-${s.id}`,
              kind: 'table',
              table: b.table,
            })
          }
        }
      }
    }

    return items
  }, [paper, slug, isTextOnlyPage, work, intro, sections, figureLabels])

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
  // so every link available on the homepage is immediately clickable at the top
  // of the project page too.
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

  // Adjacent visual projects for the bottom "More Work" strip (excludes wide Colophon footnote)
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

  // Prepare right-panel text sections (omitting image/carousel blocks already unpacked on the left)
  const textSections = showFull
    ? sections
        .map((s) => ({
          section: s,
          rendered: s.blocks
            .map((b, i) => renderTextBlock(b, i))
            .filter((node) => node !== null),
        }))
        .filter((entry) => entry.rendered.length > 0)
    : []

  const openFullAbout = () => {
    setAboutOpen(true)
    if (window.innerWidth <= 960) {
      requestAnimationFrame(() => {
        document.getElementById('case-about-pane')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    }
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

            <div className="case-head-right">
              {projectLinks.length > 0 && (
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
              )}

              {!isTextOnlyPage && (
                <button
                  type="button"
                  className={`case-about-toggle${aboutOpen ? ' case-about-toggle-open' : ''}`}
                  aria-expanded={aboutOpen}
                  onClick={() => setAboutOpen((v) => !v)}
                >
                  <span>About the project</span>
                  <span className="case-about-glyph" aria-hidden="true">
                    {aboutOpen ? '×' : '+'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Colophon: clean text-only editorial page with no stale cover animation */}
        {isTextOnlyPage ? (
          <div className="colophon-page-body">
            <div className="colophon-prose">
              {sections.map((s) => (
                <section key={s.id} className="paper-section">
                  {s.blocks.map((b, i) => renderTextBlock(b, i))}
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
          /* Visual-first Pentagram workspace:
             - Closed: unpacked top-to-bottom visual stream + compact bottom About strip.
             - Open: unpacked visual stream stays on the left; FULL project write-up
               & metadata opens sticky on the right (zero duplicated text). */
          <div className={`case-workspace${aboutOpen ? ' case-workspace-split' : ''}`}>
            <div className="case-primary">
              <div className="case-gallery" aria-label="Project visuals">
                {galleryItems.map((item) => {
                  if (item.kind === 'downloads' && item.projectId && item.href) {
                    return (
                      <div key={item.key} className="case-gallery-note">
                        <CurseForgeDownloads projectId={item.projectId} href={item.href} />
                      </div>
                    )
                  }
                  if (item.kind === 'chart' && item.chartKey && paperCharts[item.chartKey]) {
                    return (
                      <div key={item.key} className="case-gallery-chart">
                        <FigureChart chart={paperCharts[item.chartKey]} caption={item.caption} />
                      </div>
                    )
                  }
                  if (item.kind === 'explorer' && item.explorerHeading) {
                    return (
                      <div key={item.key} className="case-gallery-explorer">
                        <SurveyExplorer heading={item.explorerHeading} />
                      </div>
                    )
                  }
                  if (item.kind === 'table' && item.table) {
                    return (
                      <div key={item.key} className="case-gallery-table">
                        <PaperTableBlock table={item.table} />
                      </div>
                    )
                  }
                  if (item.kind === 'image' && item.src) {
                    return (
                      <figure
                        key={item.key}
                        className={`case-gallery-figure${item.plain ? ' case-gallery-plain' : ''}`}
                      >
                        <Zoomable>
                          <img
                            src={item.src}
                            alt={item.alt ?? ''}
                            width={item.width}
                            height={item.height}
                            loading={item.key.startsWith('lead-') || item.key === 'thesis-cover' ? 'eager' : 'lazy'}
                            className={item.srcLight ? 'paper-img-dark' : undefined}
                          />
                          {item.srcLight ? (
                            <img
                              src={item.srcLight}
                              alt={item.alt ?? ''}
                              width={item.width}
                              height={item.height}
                              loading={item.key.startsWith('lead-') ? 'eager' : 'lazy'}
                              className="paper-img-light"
                            />
                          ) : null}
                        </Zoomable>
                        {item.caption ? <figcaption>{item.caption}</figcaption> : null}
                      </figure>
                    )
                  }
                  return null
                })}
              </div>

              {/* Compact bottom About summary strip when the full panel is closed */}
              {!aboutOpen && (
                <section className="case-bottom-brief" aria-label="Project details">
                  <div className="case-bottom-brief-top">
                    <div className="case-bottom-meta">
                      <div className="case-summary-item">
                        <span className="case-summary-label">Category</span>
                        <span className="case-summary-val">{paper.eyebrow}</span>
                      </div>
                      {paper.meta.map((m) => (
                        <div key={m.label} className="case-summary-item">
                          <span className="case-summary-label">{m.label}</span>
                          <span className="case-summary-val">{m.value}</span>
                        </div>
                      ))}
                    </div>

                    <div className="case-bottom-actions">
                      {projectLinks.map((l) => (
                        <a
                          key={l.href}
                          href={l.isPdf ? withViewerParams(l.href) : l.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="paper-link"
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
                          {l.label}<ArrowOut />
                        </a>
                      ))}
                    </div>
                  </div>

                  <div className="case-bottom-cta">
                    <button
                      type="button"
                      className="case-read-btn"
                      onClick={openFullAbout}
                    >
                      <span>{intro?.gated ? 'Read abstract & full paper' : 'About the project'}</span>
                      <span aria-hidden="true">+</span>
                    </button>
                  </div>
                </section>
              )}
            </div>

            {/* Sticky right-hand FULL write-up & metadata panel (opened via "About the project +") */}
            {aboutOpen && (
              <aside id="case-about-pane" className="case-about-pane" aria-label="About the project">
                <div className="case-about-pane-head">
                  <span className="case-about-pane-label">About the project</span>
                  <button
                    type="button"
                    className="case-about-close"
                    onClick={() => setAboutOpen(false)}
                    aria-label="Close about panel"
                  >
                    Close ×
                  </button>
                </div>

                <div className="case-about-full">
                  {intro ? (
                    <section className="paper-section">
                      <h2 id="intro" className="paper-section-title">
                        {intro.title}
                        <HeadingAnchor id="intro" />
                      </h2>
                      {intro.paragraphs.map((text, i) => (
                        <p key={i} className="paper-para">{text}</p>
                      ))}
                    </section>
                  ) : null}

                  {intro?.gated && !expanded ? (
                    <div className="case-about-expand">
                      <button
                        type="button"
                        className="paper-expand-btn"
                        onClick={() => setExpanded(true)}
                      >
                        Read the full paper
                      </button>
                    </div>
                  ) : null}

                  {textSections.map(({ section: s, rendered }) => (
                    <section
                      key={s.id}
                      className={`paper-section${s.id === 'references' ? ' paper-section-references' : ''}`}
                    >
                      <h2 id={s.id} className="paper-section-title">
                        {s.title}
                        <HeadingAnchor id={s.id} />
                      </h2>
                      {rendered}
                    </section>
                  ))}

                  {showFull && paper.references?.length ? (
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
                </div>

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
                  {projectLinks.length > 0 && (
                    <div className="case-meta-item case-meta-links">
                      <dt>Links</dt>
                      <dd>
                        {projectLinks.map((l) => (
                          <a
                            key={l.href}
                            href={l.isPdf ? withViewerParams(l.href) : l.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="case-meta-link"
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
                            {l.label} <ArrowOut />
                          </a>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
              </aside>
            )}
          </div>
        )}

        {/* Bottom "More Work" Strip */}
        {moreWorks.length > 0 && (
          <section className="case-more" aria-label="More projects">
            <div className="case-more-header">
              <h2 className="case-more-title">More Work</h2>
              <Link to="/" state={{ focus: 'projects' }} className="case-more-all">
                All projects <ArrowOut />
              </Link>
            </div>
            <div className="case-more-grid">
              {moreWorks.map((m, idx) => (
                <Link key={m.to} to={m.to} className="case-more-card">
                  <div className="case-more-media">
                    <img
                      src={m.image.src}
                      alt={m.image.alt}
                      loading="lazy"
                      className={m.image.srcLight ? 'paper-img-dark' : undefined}
                    />
                    {m.image.srcLight && (
                      <img
                        src={m.image.srcLight}
                        alt={m.image.alt}
                        loading="lazy"
                        className="paper-img-light"
                      />
                    )}
                  </div>
                  <span className="case-more-dir">{idx === 0 ? 'Previous' : 'Next'}</span>
                  <h3 className="case-more-name">{m.navLabel ?? m.title}</h3>
                  <p className="case-more-blurb">{m.blurb}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
      <ScrollButton />
      {pdfModalSrc && <PdfModal src={pdfModalSrc} onClose={() => setPdfModalSrc(null)} />}
    </div>
  )
}

export default Paper
