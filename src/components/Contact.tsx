import React, { useState } from 'react'
import ArrowOut from './ArrowOut'
import { contactLinks, isMailto } from '../content/contact-links'
import './../styling/components/Contact.css'

const mailLink = contactLinks.find((l) => isMailto(l.href))!
const address = mailLink.href.replace(/^mailto:/, '')

/* The form has no backend: Send opens the reader's mail app with the message
 * composed, addressed to Kian. The note under the button says so, so nobody
 * thinks it went. Swapping in a real endpoint later only changes `send`. */
function ContactForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')

  const send = (e: React.FormEvent) => {
    e.preventDefault()
    const sign = email.trim() ? `${name.trim()} (${email.trim()})` : name.trim()
    const params = new URLSearchParams({
      subject: subject.trim() || `Hello from ${name.trim()}`,
      body: `${message.trim()}\n\n${sign}`,
    })
    // URLSearchParams writes spaces as "+", which mail apps keep literally.
    window.location.href = `mailto:${address}?${params.toString().replace(/\+/g, '%20')}`
  }

  return (
    <form className="contact-form" onSubmit={send}>
      <div className="contact-form-pair">
        <label className="contact-field">
          <span className="contact-field-label">Name</span>
          <input
            className="contact-input"
            name="name"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="contact-field">
          <span className="contact-field-label">
            Email <span className="contact-field-optional">optional</span>
          </span>
          <input
            className="contact-input"
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
      </div>
      <label className="contact-field">
        <span className="contact-field-label">
          Subject <span className="contact-field-optional">optional</span>
        </span>
        <input
          className="contact-input"
          name="subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
      </label>
      <label className="contact-field">
        <span className="contact-field-label">Message</span>
        <textarea
          className="contact-input contact-textarea"
          name="message"
          rows={6}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </label>
      <div className="contact-form-foot">
        <button type="submit" className="contact-send">
          Send
          <ArrowOut className="contact-send-arrow" />
        </button>
        <p className="contact-form-note">Opens your mail app with this filled in, addressed to {address}.</p>
      </div>
    </form>
  )
}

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
                    {isMailto(l.href) ? address : l.label}
                    <ArrowOut className="contact-row-arrow" />
                  </span>
                </a>
              ))}
            </div>
          </div>

          <ContactForm />
        </div>
      </div>
    </section>
  )
}

export default Contact
