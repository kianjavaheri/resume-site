import React from 'react'
import './../styling/components/Proficiency.css'
import { skillGroups } from '../content/skills'

function Proficiency() {
  return (
    <section id="skills" className="editorial-section">
      <div className="site-container">
        <header className="editorial-section-header">
          <h2 className="editorial-section-title">Skills &amp; Tools</h2>
        </header>

        <div className="skills-columns">
          {skillGroups.map((g) => (
            <div className="skill-col" key={g.label}>
              <h3 className="skill-col-title">{g.label}</h3>
              <ul className="skill-list">
                {g.skills.map((s) => (
                  <li className="skill-row" key={s.title}>
                    <span className="skill-icon-box" aria-hidden="true">
                      {s.src ? (
                        <img
                          src={s.src}
                          className={`skill-icon${s.invertDark ? ' skill-icon-invert' : ''}`}
                          alt=""
                        />
                      ) : (
                        <span className="skill-monogram">{s.abbr}</span>
                      )}
                    </span>
                    <span className="skill-name">{s.title}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Proficiency
