// Full text of the papers that have a reading page on the site, converted from
// the source PDFs. Paragraph breaks come from the PDF's own first-line indents
// (see CLAUDE.md, "Paper pages"), not from guessing at line lengths.

// One slide of a carousel. The label is what the reader flips between — it is
// drawn under the frame and is also the active slide's alt text.
export interface CarouselFigure {
  src: string
  // The light-theme twin of `src`, for a picture that is itself themed (a
  // screenshot of an app that has both). Both <img>s render and CSS shows the
  // one matching the page's theme — see `.paper-img-light` in Paper.css.
  srcLight?: string
  width?: number
  height?: number
  label?: string
}

export type Block =
  | { type: 'p'; text: string }
  | { type: 'quote'; text: string }
  // Subheading inside a section (the thesis has two heading levels).
  // `id` is NOT written by the generated modules — it is injected by
  // `renderedSections()` in paper-view.ts, so a subheading can be linked to and
  // can appear in the search index. It travels on the block rather than in a
  // map keyed by position because the render path regroups blocks (a run of
  // figures folds into one carousel) and every index shifts when it does.
  | { type: 'h3'; text: string; id?: string }
  // Bulleted list. The capstone poster is written as bullets, not prose;
  // `nested` marks the poster's second-level (➢) items. `ordered` draws an
  // <ol> instead, for steps whose order is the point.
  | { type: 'list'; items: string[]; nested?: boolean; ordered?: boolean }
  // Term/detail pairs — a two-column table that would rather be a <dl>. The
  // Material Boxes page's documentation index is eight rows of "page name" and
  // "what it covers", which a real table would send into a sideways scroll on
  // a phone, and whose first column wants to be a link.
  | { type: 'deflist'; items: { term: string; href?: string; detail: string }[] }
  // Live commit activity for this repository, fetched in the browser from
  // GitHub's public API. Carries no data of its own — the block is a marker
  // saying "put the strip here", because the numbers are not known at build
  // time and must not be baked into the bundle. See GitHubActivity.tsx.
  | { type: 'activity' }
  // Live total downloads for a CurseForge project, fetched in the browser —
  // a marker like `activity`, for the same reason: the number changes after
  // the build. See CurseForgeDownloads.tsx for where it comes from.
  | { type: 'downloads'; projectId: number; href: string }
  // The thesis's survey description drawn as a structured outline. A marker
  // like `activity`: the content is in content/survey.ts, and the block is put
  // in place of the generated paragraphs by `surveyOutlines` below.
  | { type: 'surveyOutline' }
  // Figures shown one at a time instead of stacked. Written inline on a
  // hand-written page; on a GENERATED one the module can't be hand-edited, so
  // Paper.tsx folds a run of consecutive figures into this same shape from
  // `figureCarousels` below.
  // `plain` drops the white plate the figures normally sit on. That plate is
  // there for the papers' cropped charts, which carry their own white
  // background and would show as a bright slab on a dark page. An image that is
  // ITSELF dark wants the opposite — the plate draws a white ring around it.
  | { type: 'carousel'; figures: CarouselFigure[]; plain?: boolean }
  // Cropped from the source PDF at the rectangle the image occupies there.
  // width/height are the PNG's real pixel size. They must be rendered on the
  // <img>, or lazy-loaded images have no reserved space: the page grows as you
  // scroll past them and a jump to a later section lands short.
  // `alt` overrides the caption as the image's alt text, for a picture whose
  // visible caption should stay short but whose content needs describing.
  // `plain` drops the white plate — see `plain` on CarouselFigure's block below.
  | {
      type: 'figure'
      src: string
      // Light-theme twin of `src` — see CarouselFigure.
      srcLight?: string
      caption: string
      alt?: string
      plain?: boolean
      width?: number
      height?: number
    }
  // A table written straight into a section. The GENERATED papers can't use
  // this — their tables arrive as cropped images and are swapped out by src
  // through `paperTables` — so this is the hand-written pages' way in, and it
  // lands in the same <PaperTableBlock> renderer as theirs. `absorbs` means
  // nothing here: there is no extracted prose to reclaim.
  | { type: 'table'; table: PaperTable }

// A table rebuilt as markup rather than shown as a cropped image. The data
// lives in `tables.ts`, keyed by the image it replaces.
export interface PaperTable {
  // The thesis prints these as a title bar above the grid ("Table 3",
  // "Data Dictionary"). Rendered as a <caption>.
  title?: string
  columns: string[]
  rows: string[][]
  // Anything printed beneath the table, e.g. Table 4's 5-point scale key.
  notes?: Block[]
  // Paragraphs in the generated content that belong to this table and are now
  // drawn inside it — the title line the crop repeated, rows that spilled past
  // the crop's bottom edge, a notes block that fell outside it. Matched on the
  // exact text and dropped from the section, or the page prints them twice.
  absorbs?: string[]
}

export interface PaperSection {
  id: string
  title: string
  blocks: Block[]
}

export interface PaperAction {
  label: string
  href?: string
  pdfSrc?: string
}

export interface Paper {
  slug: string
  // Shown above the title. It used to match the Projects type label exactly;
  // that one has since been promoted to 600/--textcolor and this stayed
  // 500/--muted, because it sits directly above a much larger title rather than
  // beside one across a gutter.
  eyebrow: string
  title: string
  // Small key/value lines under the title: course, date, length.
  meta: { label: string; value: string }[]
  actions: PaperAction[]
  sections: PaperSection[]
  references?: string[]
}

import { basicIncome } from './basic-income'
import { csCapstone } from './cs-capstone'
import { thesis } from './thesis'
// Hand-written, not converted from a document — see project-pages.ts.
// `wageEffects` is deliberately not imported — see the commented registry
// line below and the matching entry in projects.ts.
import { rerack, materialBoxes, rentalPrices } from './project-pages'
// The site's own page. Its own module rather than project-pages.ts, which is
// specifically "the projects with no source document" — this is not a project.
import { colophon } from './colophon'

// PDFs that are no longer offered for download. The full-text files were withdrawn
// files for the thesis and the two capstones; the site links to the reading
// pages instead, and to the ASU Library record for the thesis.
//
// This is applied HERE rather than by editing the papers' own modules, because
// those three are generated from the source PDFs and carry a `View PDF` action
// in the generated output — a hand edit there is dropped by the next
// regeneration, and this isn't. The thesis and Economics files are gone from
// `public/`, so their actions would 404 anyway.
//
// THE CAPSTONE POSTER IS BACK, but only as an icon link on its project CARD
// (content/projects.ts, opened in the PDF modal). Its reading-page action is
// still withheld here; remove the entry below to show it there too.
const withheldPdfs = new Set([
  '/pdfs/thesis/thesis.pdf',
  '/pdfs/cs-capstone/cs-capstone.pdf',
  '/pdfs/basic-income/basic-income.pdf',
])

function withoutWithheldPdfs(paper: Paper): Paper {
  const actions = paper.actions.filter((a) => !(a.pdfSrc && withheldPdfs.has(a.pdfSrc)))
  return actions.length === paper.actions.length ? paper : { ...paper, actions }
}

// Structural edits to the papers, declared HERE for the same reason as
// withheldPdfs above: basic-income.ts, cs-capstone.ts and thesis.ts are
// generated from their source PDFs, so an edit made inside one of them is
// dropped by the next regeneration and an edit made here isn't.
export interface PaperEdit {
  // Section ids dropped from the page entirely.
  dropSections?: string[]
  // Figures dropped from the flow, by src. A figure that MOVED rather than
  // went away is dropped here and re-declared wherever it now renders.
  dropFigures?: string[]
  // Extra external actions appended without touching the generated PDF module.
  addActions?: PaperAction[]
}

export const paperEdits: Record<string, PaperEdit> = {
  'cs-capstone': {
    // "EPIC and Customer Archetypes" is poster apparatus: two one-word EPICs
    // and three customer types, no sentence between them. It reads as filler
    // on a page that is already short.
    dropSections: ['epic'],
    // The UI screenshot now opens the page underneath the Summary, where it
    // shows what was built before the reader is asked to read about it. It was
    // the last thing in Results, at the very bottom of the page.
    // Declared as the intro's `figure` in content/intros.ts.
    dropFigures: ['/pdfs/cs-capstone/figure4.png'],
    addActions: [{ label: 'RevolutionParts', href: 'https://www.revolutionparts.com/' }],
  },
}

// Sections of a GENERATED paper whose runs of consecutive figures draw as one
// carousel. A hand-written page writes a `carousel` block instead and needs no
// entry here — this exists because the three generated modules are rebuilt from
// their PDFs and can't carry one.
//
// `labels` names the slides, by figure src. The capstone poster carries no
// captions of its own, so these are written for the page: a carousel whose only
// caption is "2 / 3" tells the reader nothing about what they're flipping
// between.
//
// `swap` replaces a slide's picture by src, for a figure redrawn for the page
// (the PDF crop stays the generated module's source of truth), and `plain`
// drops the white plate, for slides that bring their own ground.
export const figureCarousels: Record<
  string,
  {
    sections: string[]
    labels?: Record<string, string>
    swap?: Record<string, { src: string; width: number; height: number }>
    plain?: boolean
  }
> = {
  // Three architecture diagrams stacked ran 1,210px of a 3,862px page.
  'cs-capstone': {
    sections: ['design'],
    labels: {
      '/pdfs/cs-capstone/figure1.png': 'The capstone API in place of EasyPost',
      '/pdfs/cs-capstone/figure2.png': 'Rate request sequence',
      '/pdfs/cs-capstone/figure3.png': 'Cache hit and miss flow',
    },
    // The three diagrams were drawn on a dotted gray canvas (figure 2 on white)
    // and sat on the white plate at three different ratios, so every slide
    // letterboxed in white. Redrawn at figure 1's ratio with the dotted ground
    // carried out to the edges: figure 3's own dot rows repeated above and
    // below (and its pale right strip trimmed), figure 2 as a white sheet on
    // the same dotted ground. Figure 1 already ran to its edges.
    plain: true,
    swap: {
      '/pdfs/cs-capstone/figure1.png': { src: '/images/cs-capstone/capstone-api.f79a9bec.webp', width: 1435, height: 743 },
      '/pdfs/cs-capstone/figure2.png': { src: '/images/cs-capstone/rate-sequence.3a1d9639.webp', width: 2169, height: 1123 },
      '/pdfs/cs-capstone/figure3.png': { src: '/images/cs-capstone/cache-flow.8d8f4af1.webp', width: 1589, height: 825 },
    },
  },
}

function withEdits(paper: Paper): Paper {
  const edit = paperEdits[paper.slug]
  if (!edit) return paper
  const dropped = new Set(edit.dropSections ?? [])
  const figures = new Set(edit.dropFigures ?? [])
  return {
    ...paper,
    actions: edit.addActions ? [...paper.actions, ...edit.addActions] : paper.actions,
    sections: paper.sections
      .filter((s) => !dropped.has(s.id))
      .map((s) => ({
        ...s,
        blocks: s.blocks.filter((b) => !(b.type === 'figure' && figures.has(b.src))),
      })),
  }
}

// Every project in the Projects grid has an entry here, because the cards link
// to `/projects/:slug` and nothing else. A project added to `works` without a
// page to point at is a dead card.
export const papers: Record<string, Paper> = {
  [basicIncome.slug]: withoutWithheldPdfs(withEdits(basicIncome)),
  [csCapstone.slug]: withoutWithheldPdfs(withEdits(csCapstone)),
  [thesis.slug]: withoutWithheldPdfs(withEdits(thesis)),
  // HIDDEN — uncomment together with its `works` entry in projects.ts, and
  // restore the import above. See the note there for why both move as a pair.
  // [wageEffects.slug]: wageEffects,
  [rentalPrices.slug]: rentalPrices,
  [materialBoxes.slug]: materialBoxes,
  [rerack.slug]: rerack,
  [colophon.slug]: colophon,
}

// Sections that end in a long run of survey charts. Everything from the
// heading named here to the end of the section is replaced by the interactive
// explorer in components/SurveyExplorer.tsx, which draws the same results from
// the response counts in content/survey.ts. The heading itself stays visible
// above it, and the generated figure blocks it supersedes are dropped from the
// flow rather than rendered as pictures.
//
// Declared here rather than in the paper's own module because those modules are
// generated from the PDFs: this keeps the grouping out of the extracted content
// so regenerating can't drop it. `afterHeading` must match the heading exactly.
export const surveyExplorers: Record<string, { sectionId: string; afterHeading: string }> = {
  thesis: { sectionId: 'discussion', afterHeading: 'Bar Graph Breakdowns' },
}

// Runs of generated paragraphs replaced by the structured survey outline
// (components/SurveyOutline.tsx, content in content/survey.ts). Everything
// after `afterHeading` up to — not including — the first paragraph starting
// with `until` becomes one `surveyOutline` block. Declared here for the same
// reason as `surveyExplorers`: thesis.ts is regenerated from the PDF. If a
// regeneration moves either marker, the cut finds nothing and the paragraphs
// simply render as before.
export const surveyOutlines: Record<
  string,
  { sectionId: string; afterHeading: string; until: string }
> = {
  thesis: { sectionId: 'data-and-methods', afterHeading: 'Description of Survey', until: 'Methods:' },
}
