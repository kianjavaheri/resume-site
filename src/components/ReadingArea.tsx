import React from 'react'
import type { CSSProperties, ReactNode } from 'react'
import FigureStrip from './FigureStrip'
import HeadingAnchor from './HeadingAnchor'
import type { Block } from '../content/papers'
import type { RenderedSection } from '../content/paper-view'
import { paperTables } from '../content/tables'
import { paperCharts } from '../content/charts'

/* The coloured part of a project page, below the summary (Dec 2026).

   The contents list is SectionNav, pinned under the nav.

   Two columns, after DBCo's case-study notes: a section's title on the left,
   where it stays put while its text scrolls past, and the text on the right.
   It still reads top to bottom. The full width goes to whatever can use it:

   - a carousel is a strip, edge to edge;
   - pictures that follow one another stand side by side;
   - charts that follow one another stay in the text column, as a group;
   - a portrait picture sits in the left column, beside the text it was under.

   `layoutSection` decides which is which from the blocks alone, so neither the
   generated papers nor the hand-written pages carry any layout. */
type Figure = Extract<Block, { type: 'figure' }>
type Row =
  | { kind: 'text'; blocks: Array<Block | Block[]>; aside: Figure[] }
  | { kind: 'strip'; block: Extract<Block, { type: 'carousel' }> }
  | { kind: 'set'; blocks: Figure[] }

const isChart = (b: Block) => b.type === 'figure' && Boolean(paperCharts[b.src])
const isPicture = (b: Block): b is Figure =>
  b.type === 'figure' && !paperCharts[b.src] && !paperTables[b.src]
const isPortrait = (b: Block): b is Figure =>
  isPicture(b) && Boolean(b.width && b.height && b.height / b.width > 1.2)

function layoutSection(blocks: Block[]): Row[] {
  const rows: Row[] = []
  let text: Extract<Row, { kind: 'text' }> | null = null
  const into = () => {
    if (!text) {
      text = { kind: 'text', blocks: [], aside: [] }
      rows.push(text)
    }
    return text
  }
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]
    if (b.type === 'carousel') {
      rows.push({ kind: 'strip', block: b })
      text = null
      continue
    }
    const same = isChart(b) ? isChart : isPicture(b) ? isPicture : null
    if (same) {
      let end = i + 1
      while (end < blocks.length && same(blocks[end])) end++
      if (end - i > 1 && same === isChart) {
        into().blocks.push(blocks.slice(i, end))
        i = end - 1
        continue
      }
      if (end - i > 1) {
        rows.push({ kind: 'set', blocks: blocks.slice(i, end).filter(isPicture) })
        text = null
        i = end - 1
        continue
      }
    }
    if (isPortrait(b)) into().aside.push(b)
    else into().blocks.push(b)
  }
  return rows
}

// "Description/Justification" is one word to the browser, and too long for the
// title column: let it break after the slash.
const breakAtSlash = (title: string) =>
  title.split('/').map((part, i) => (
    <React.Fragment key={i}>
      {i ? <>/<wbr /></> : null}
      {part}
    </React.Fragment>
  ))

function ReadingArea({
  sections,
  references,
  renderBlock,
  renderAfter,
}: {
  sections: RenderedSection[]
  references?: string[]
  renderBlock: (b: Block, i: number) => ReactNode
  // Anything a page adds to the end of a section, at full width.
  renderAfter: (s: RenderedSection) => ReactNode
}) {
  return (
    <article className="read">
      {sections.map((s) => {
        const rows = layoutSection(s.blocks)
        // The title always has a text row to sit in, even an empty one.
        if (rows[0]?.kind !== 'text') rows.unshift({ kind: 'text', blocks: [], aside: [] })
        return (
          <section
            key={s.id}
            id={s.id}
            className={`read-section${s.id === 'references' ? ' paper-section-references' : ''}`}
          >
            {rows.map((row, r) => {
              if (row.kind === 'strip') {
                return <FigureStrip key={r} figures={row.block.figures} plain={row.block.plain} />
              }
              if (row.kind === 'set') {
                // Each as wide as its shape needs for all to be one height.
                return (
                  <div key={r} className="read-wrap read-set-pictures">
                    {row.blocks.map((b, i) => (
                      <div
                        key={i}
                        style={{ '--ratio': (b.width ?? 4) / (b.height ?? 3) } as CSSProperties}
                      >
                        {renderBlock(b, i)}
                      </div>
                    ))}
                  </div>
                )
              }
              return (
                <div key={r} className="read-wrap read-row">
                  <div className="read-side">
                    <div className="read-side-stick">
                      {r === 0 ? (
                        <h2 className="read-title">
                          {breakAtSlash(s.title)}
                          <HeadingAnchor id={s.id} />
                        </h2>
                      ) : null}
                      {row.aside.map(renderBlock)}
                    </div>
                  </div>
                  {row.blocks.length ? (
                    <div className="read-main">
                      {row.blocks.map((b, i) =>
                        Array.isArray(b) ? (
                          <div key={i} className="read-set">{b.map(renderBlock)}</div>
                        ) : (
                          renderBlock(b, i)
                        )
                      )}
                    </div>
                  ) : null}
                </div>
              )
            })}
            {renderAfter(s)}
          </section>
        )
      })}

      {references?.length ? (
        <section id="references" className="read-section">
          <div className="read-wrap read-row">
            <div className="read-side">
              <div className="read-side-stick">
                <h2 className="read-title">
                  References
                  <HeadingAnchor id="references" />
                </h2>
              </div>
            </div>
            <ul className="read-main paper-references">
              {references.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </article>
  )
}

export default ReadingArea
