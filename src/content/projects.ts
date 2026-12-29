// The projects in the grid, and the types behind them.
//
// This lives in content/ rather than in components/Projects.tsx because there
// are two consumers now: the grid, and the nav bar's Projects dropdown. One
// list, so a project can't appear in one and not the other.

// The card's visual. Required, not optional: this section is a grid of
// thumbnails, and one card without art would read as a broken tile rather than
// as a quieter entry. Making it required means a new project can't be added
// without one. width/height are the file's real pixel size — they cost nothing
// here because `.project-visual` already reserves the box by aspect-ratio, but
// they keep the <img> honest if that rule is ever dropped.
export interface WorkImage {
  src: string
  width: number
  height: number
  // Describes what the picture SHOWS. Not a repeat of the title, which sits
  // next to it and is already read out.
  alt: string
  // The same picture drawn for the LIGHT theme, same pixel size. `src` is the
  // dark one (and what the share image is made from). Optional: most
  // thumbnails are photographs or screenshots that read on either theme.
  // Swapped in CSS, not with <picture>, because the theme is a stored
  // preference as well as the OS setting — see `.project-img-light`.
  srcLight?: string
}

// Icon-only, so `label` is the ONLY name this link has: it is both the
// accessible name and the tooltip. Every one is an ordinary outbound href —
// the card itself already covers the "read this on my site" case.
//
// `links` is optional and two cards have none: the paper PDFs were withdrawn
// (see papers.ts), which left the capstone poster and the Economics capstone
// with nothing outbound to point at. That used to misalign the footer, but the
// go-arrow is on every card now and holds the row's height on its own.
export interface WorkLink {
  label: string
  icon: 'paper' | 'pdf' | 'library' | 'site' | 'company' | 'github' | 'curseforge'
  href: string
}

export type WorkDiscipline =
  | 'Software & Apps'
  | 'Backend & Systems'
  | 'Machine Learning'
  | 'Research & Policy'

export type WorkDomain =
  | 'Consumer & Product'
  | 'Economics & Data'
  | 'Enterprise & Infrastructure'

export const WORK_DISCIPLINES: readonly WorkDiscipline[] = [
  'Software & Apps',
  'Backend & Systems',
  'Machine Learning',
  'Research & Policy',
]

export const WORK_DOMAINS: readonly WorkDomain[] = [
  'Consumer & Product',
  'Economics & Data',
  'Enterprise & Infrastructure',
]

export interface WorkProps {
  image: WorkImage
  // Optional higher-res or editorial full-bleed hero image for the homepage
  // hero showcase and project case study cover.
  heroSrc?: string
  heroSrcLight?: string
  heroPosition?: string
  heroRank?: number
  // Where the card goes. Always a route on this site — every project has a
  // page under /projects/:slug, so there is no outbound-link case to handle.
  to: string
  // A full-width banner under the grid instead of a tile: no picture, title and
  // blurb on the left, chips and icons on the right. `image` is STILL required
  // on one — it is not drawn, but the share image and its alt text are keyed
  // off it (see prerender-meta.mjs), so a wide card with no image would fail
  // the build.
  wide?: boolean
  wip?: boolean
  // Shipped version, e.g. 'Version 1.1.0'. Green badge, left of the WIP one.
  release?: string
  title: string
  // A SHORT name for the nav dropdown, where the card's title would wrap to
  // three lines (the thesis's runs 71 characters). Optional: it falls back to
  // `title`, so a project only needs one when the full title is too long for a
  // ~260px menu row. This is the third length the same project is written at —
  // the page's full title, the card's shortened one, and this.
  navLabel?: string
  // Two or three lines. See the note on the `works` array.
  blurb: string
  tags?: string[]
  disciplines?: WorkDiscipline[]
  domains?: WorkDomain[]
  links?: WorkLink[]
}

// Every card links to a page under /projects/:slug, and that is the ONLY thing a
// card does — the whole tile is one <Link>.
//
// `blurb` is a TEASER, not the project's description. Two or three lines, in
// the register of the reference portfolio's cards: what the thing is, and the
// one fact worth knowing. The full text lives on the project's own page, and
// the two are written separately on purpose — a truncated long description
// reads like a truncated long description.
//
// There is no `tag` any more. The project type ("CS Capstone", "Personal
// Project") moved onto each page, where it was already rendered as the
// `eyebrow` — it was duplicated, and on the card it was competing with the
// counter for the same corner.
export const works: Array<WorkProps> = [
  {
    title: 'Revolution Parts Shipment Quoting Microservice',
    navLabel: 'Shipment Quoting Microservice',
    to: '/projects/cs-capstone',
    heroRank: 4,
    // The poster, opened the way the resume is: in the PDF modal on desktop, in
    // a new tab on a phone. See WorkCard's `onOpenPdf`.
    links: [
      { label: 'RevolutionParts', icon: 'company', href: 'https://www.revolutionparts.com/' },
      { label: 'View Poster PDF', icon: 'pdf', href: '/pdfs/cs-capstone/cs-capstone.pdf' },
    ],
    image: { src: '/images/projects/shipment-quoting.e5c3c61c.webp', width: 2000, height: 1200, alt: 'Hand-lettered 2.8x faster in warm white on black, the stroke of the x running on under the word like a delivery route and ending in a small lumpy parcel, over SHIPPING QUOTES FOR REVOLUTION PARTS in spaced capitals' },
    blurb: 'A Dockerized caching layer sitting in front of carrier quote APIs, in Flask and PostgreSQL. Cut quoting latency 64.4%, a 2.8x speedup over live calls.',
    tags: ['Python', 'Flask', 'PostgreSQL', 'Docker'],
    disciplines: ['Backend & Systems'],
    domains: ['Enterprise & Infrastructure'],
  },
  {
    title: 'Public Perception vs. Actual Economic Effects of U.S.–China Trade Policy',
    navLabel: 'Barrett Honors Thesis',
    to: '/projects/thesis',
    heroRank: 6,
    links: [{ label: 'View in ASU Library', icon: 'library', href: 'https://keep.lib.asu.edu/items/203948' }],
    image: { src: '/images/projects/thesis-survey.65e848f6.webp', width: 1600, height: 900, alt: 'Editorial data summary of the Barrett Honors Thesis trade policy survey highlighting tariff incidence (80.5%), pass-through (90.7%), trade sentiment (94.8%), and EV tariff awareness (36.9%)' },
    blurb: 'Why the public read the 2018–2020 trade war so differently from the economy itself. A survey, and NLP over the open-ended answers. Barrett honors thesis.',
    tags: ['NLP', 'Survey Research', 'Qualtrics'],
    disciplines: ['Research & Policy', 'Machine Learning'],
    domains: ['Economics & Data'],
  },
  {
    title: 'Universal Basic Income vs. Targeted Welfare',
    navLabel: 'Universal Basic Income',
    to: '/projects/basic-income',
    heroRank: 2,
    image: { src: '/images/projects/basic-income.f93cb12c.webp', width: 700, height: 525, alt: 'A collage illustration on cobalt blue: a brown envelope filled with green dollar bills, a house, a red medical cross, and a past-due bill' },
    blurb: 'Five recent studies on whether a basic income is affordable, across developing and developed economies, and what the choice of funding does to growth.',
    tags: ['Macroeconomics', 'Policy Analysis'],
    disciplines: ['Research & Policy'],
    domains: ['Economics & Data'],
  },
  // HIDDEN, not deleted — A deliberate hold, Sep 2026: the project should be better understood the
  // project better before it represents him. Everything it needs is still here:
  // the page in project-pages.ts, its seven images under public/images/
  // wage-effects/ and public/og/, and the thumbnail above.
  //
  // To bring it back, uncomment THIS and the matching line in the `papers`
  // registry in papers.ts. Both, together — a work with no page fails the
  // build (prerender-meta.mjs throws), and a page with no work would be a live
  // URL with nothing linking to it. The card, the nav dropdown row, the search
  // index, the sitemap and its prerendered HTML all follow from these two.
  // {
  //   title: 'Estimating the Wage Effects of a Universal Basic Income',
  //   navLabel: 'Wage Effects of a UBI',
  //   to: '/projects/wage-effects',
  //   links: [{ label: 'View GitHub', icon: 'github', href: 'https://github.com/kianjavaheri/welfare-model' }],
  //   image: { src: '/images/projects/wage-effects.120b1d50.webp', width: 1001, height: 563, alt: 'A histogram of per-mother wage-impact estimates from the causal forest, against the average treatment effect' },
  //   blurb: 'Double Machine Learning over the Baby\u2019s First Years cash-transfer RCT, estimating what $333 a month did to mothers\u2019 hourly wages a year later.',
  //   tags: ['Python', 'EconML', 'XGBoost', 'Causal Inference'],
  // },
  {
    title: 'Santa Cruz Rental Price Model',
    to: '/projects/rental-prices',
    heroRank: 3,
    links: [
      { label: 'View Live Site', icon: 'site', href: 'https://rental-prices.vercel.app/' },
      { label: 'View GitHub', icon: 'github', href: 'https://github.com/kianjavaheri/rental-prices' },
    ],
    image: { src: '/images/projects/rental-prices.d71e0bb0.webp', width: 2000, height: 1147, alt: 'The Santa Cruz Rent Model web app: a dark street map of Santa Cruz with green listed-block pins beside a green estimate panel showing $2,574/mo for a one-bedroom on Pennsylvania Ave, an 80% range of $2,094 to $3,165, the block\u2019s listing history and the inputs that moved the number' },
    blurb: 'A rent model for studios and one-bedrooms across Santa Cruz and Monterey counties. Type an address, get a price and the range it probably falls in.',
    tags: ['LightGBM', 'Linear Regression', 'Gradient Boosting', 'Ridge Regression', 'Feature Engineering'],
    disciplines: ['Machine Learning', 'Software & Apps'],
    domains: ['Economics & Data'],
  },
  {
    release: 'Version 1.1.0',
    title: 'Material Boxes',
    to: '/projects/material-boxes',
    heroRank: 5,
    links: [
      { label: 'View CurseForge', icon: 'curseforge', href: 'https://www.curseforge.com/minecraft/mc-mods/material-boxes' },
      { label: 'View GitHub', icon: 'github', href: 'https://github.com/kianjavaheri/material-boxes' },
    ],
    image: { src: '/images/projects/material-boxes.bdeb473e.webp', width: 1600, height: 960, alt: 'Material Boxes Minecraft mod chest with color-coded progress slots and missing-materials HUD framed inside a pixelated grass-block border' },
    blurb: 'A client-side Fabric mod that tracks the materials a Minecraft build needs, color-coding chests by what is still missing.',
    // tags: ['Java', 'Fabric', 'Minecraft Modding', 'Claude API'],
    tags: ['Java', 'Fabric', 'Minecraft Modding'],
    disciplines: ['Software & Apps'],
    domains: ['Consumer & Product'],
  },
  // Two badges: the green one is the version, and WIP says it is still being
  // built — the iPhone & Apple Watch app is in TestFlight beta, with the App
  // Store release still to come. (Renamed from LiftTrack.)
  {
    wip: true,
    release: 'Version 1.0 Beta',
    title: 'Rerack',
    to: '/projects/rerack',
    heroSrc: '/images/rerack/landing.dd11ddad.webp',
    heroSrcLight: '/images/rerack/landing-light.a23a83f6.webp',
    heroPosition: 'center center',
    heroRank: 1,
    links: [
      { label: 'View Website', icon: 'company', href: 'https://www.rerackapp.net' },
    ],
    image: { src: '/images/projects/rerack.b97ed146.webp', srcLight: '/images/projects/rerack-light.28f302a8.webp', width: 1280, height: 720, alt: 'The Rerack logo on a crimson red field: a disc split by two slanted, hooked strokes into a lowercase r, in white on red (dark) or charcoal on red (light)' },
    blurb: 'A workout tracker for iPhone and Apple Watch I built to replace my notes app: plan routines, log sets against last time, chart progress. In TestFlight beta.',
    tags: ['TypeScript', 'React', 'Swift', 'SwiftUI', 'Firebase', 'Capacitor'],
    disciplines: ['Software & Apps'],
    domains: ['Consumer & Product'],
  },
  // LAST IN THE GRID, and that is the order it should keep: it is the site
  // itself, not a project, so it reads as a footnote to the five above rather
  // than competing with them. It still earns a card rather than a footer link,
  // because a reader who skims the grid and leaves is exactly the reader it is
  // written for — and because the authorship note belongs somewhere findable
  // rather than buried.
  //
  // The thumbnail is the site's OWN ambient figure, rendered to a still from
  // the same constants components/PulseRing.tsx animates — so the card cannot
  // show a motif the page no longer uses. See docs/components.md.
  {
    wide: true,
    title: 'How This Site Is Built',
    navLabel: 'Colophon',
    to: '/projects/colophon',
    links: [
      { label: 'View GitHub', icon: 'github', href: 'https://github.com/kianjavaheri/resume-site' },
    ],
    image: { src: '/images/projects/colophon.7105eb66.webp', width: 900, height: 506, alt: 'The blue ring that drifts behind the About card, drawn as overlapping translucent strokes on a pale background' },
    blurb: 'Notes on the creation of this site and what I did.',
    // NOT a tech stack, deliberately. The tags credit the design work, not what
    // the project contains — and on this one the code was not hand-written.
    // React and Vite here would claim exactly the thing the page is careful
    // not to.
    tags: ['System Design', 'Agentic Coding'],
    disciplines: ['Software & Apps'],
    domains: ['Consumer & Product'],
  },
]
