// The thesis's "Description of Survey" as a structured outline: a strip of
// the sixteen questions grouped by section, then each section with its own
// questions as rows. Content and rationale in content/survey.ts.
import { surveyOutline, surveyQuestions } from '../content/survey'

const names = new Map(surveyQuestions.map((q) => [q.number, q.short]))

// Q1-Q16 by section, for the strip. Derived from the ranges so the strip and
// the headings below it cannot disagree.
function numbers(range: string): number[] {
  const [a, b] = range.replace(/^Q/, '').split('–').map(Number)
  return Array.from({ length: b - a + 1 }, (_, i) => a + i)
}

export default function SurveyOutline() {
  return (
    <div className="paper-outline">
      <div className="paper-outline-strip" aria-hidden="true">
        {surveyOutline.map((s, i) => (
          <div key={s.title} className="paper-outline-group">
            <div className="paper-outline-cells">
              {numbers(s.range).map((n) => (
                <span key={n} className={`paper-outline-cell paper-outline-cell-${i + 1}`}>{n}</span>
              ))}
            </div>
            <span className="paper-outline-group-label">{s.short}</span>
          </div>
        ))}
      </div>

      {surveyOutline.map((s, i) => (
        <section key={s.title} className="paper-outline-section">
          <div className="paper-outline-kicker">
            Section {i + 1} <span className="paper-outline-range">{s.range}</span>
          </div>
          <h4 className="paper-outline-title">{s.title}</h4>
          <p className="paper-outline-summary">{s.summary}</p>

          {s.fields ? (
            <ul className="paper-outline-fields">
              {s.fields.map((f) => (
                <li key={f} className="paper-outline-field">{f}</li>
              ))}
              {s.filter ? (
                <li className="paper-outline-field paper-outline-field-filter">
                  <span className="paper-outline-field-key">Filter</span>
                  {s.filter}
                </li>
              ) : null}
            </ul>
          ) : null}

          {s.questions ? (
            <ol className="paper-outline-questions">
              {s.questions.map((q) => (
                <li key={q.number} className="paper-outline-q">
                  <span className="paper-outline-q-num">Q{q.number}</span>
                  <div>
                    <div className="paper-outline-q-head">
                      <span className="paper-outline-q-name">{names.get(q.number)}</span>
                      {q.tag ? <span className="paper-outline-tag">{q.tag}</span> : null}
                    </div>
                    <p className="paper-outline-q-detail">{q.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          ) : null}
        </section>
      ))}
    </div>
  )
}
