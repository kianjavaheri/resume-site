import React from 'react'
import './../styling/components/Awards.css'

const awards: Array<{ name: string; detail?: string }> = [
  { name: "Dean's List", detail: 'All eight semesters' },
  { name: 'Barrett, The Honors College', detail: 'Arizona State University' },
  { name: 'Summa Cum Laude', detail: 'GPA 3.93' },
]

function Awards() {
  return (
    <section id="awards" className="editorial-section awards-band">
      <div className="site-container">
        <div className="awards-layout">
          <div className="awards-heading-col">
            <h2 className="editorial-section-title">Honors &amp; Awards</h2>
          </div>
          <ol className="awards-list">
            {awards.map((a, i) => (
              <li className="award-row" key={a.name}>
                <span className="award-index" aria-hidden="true">0{i + 1}</span>
                <div className="award-copy">
                  <span className="award-name">{a.name}</span>
                  {a.detail ? <span className="award-detail">{a.detail}</span> : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

export default Awards
