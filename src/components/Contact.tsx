import React from 'react'
import ArrowOut from './ArrowOut'
import { contactLinks, isMailto } from '../content/contact-links'
import './../styling/components/Contact.css'

function Contact() {
  return (
    <section id="contact" className="contact-band">
      <div className="site-container">
        <div className="contact-grid">
          <div className="contact-intro">
            <p className="contact-kicker">Contact</p>
            <h2 className="contact-headline">Get in touch.</h2>
            <p className="contact-sub">
              Based in the Bay Area, California. Open to conversations about software engineering,
              economics research, and design.
            </p>
          </div>

          <div className="contact-links-list">
            {contactLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                {...(isMailto(l.href) ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                className="contact-row"
              >
                <span className="contact-row-label">{l.label}</span>
                <span className="contact-row-meta">
                  {l.icon === 'mail' ? 'kianjavaheri911@gmail.com' : l.label}
                  <ArrowOut className="contact-row-arrow" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Contact
