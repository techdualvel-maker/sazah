import { useState } from 'react'
import { useSearchParams } from 'react-router'
import SupportNav from '../components/SupportNav.jsx'
import { site } from '../content/live.js'
import { useProducts } from '../content/useProducts.js'

export default function Contact() {
  const [params] = useSearchParams()
  const { items } = useProducts()
  const piece = items.find((p) => p.slug === params.get('piece'))
  const [state, setState] = useState({ status: 'idle' })
  const { email, phone, address } = site.contact

  async function send(event) {
    event.preventDefault()
    const form = event.currentTarget
    setState({ status: 'sending' })
    try {
      const reply = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), piece: piece?.slug ?? '' }),
      })
      const result = await reply.json()
      if (reply.ok) return setState({ status: 'sent' })
      setState({ status: 'error', message: result.error, field: result.field })
      form.elements[result.field]?.focus()
    } catch {
      setState({ status: 'error', message: 'Your message could not be sent. Check your connection and try again.' })
    }
  }

  const field = (name) => ({
    id: `contact-${name}`, name,
    'aria-invalid': state.field === name || undefined,
    'aria-describedby': state.field === name ? 'contact-error' : undefined,
  })

  return (
    <section className="support wrap">
      <title>Contact | SAZAH</title>
      <meta name="description" content="Ask SAZAH about a hijab, bracelet, neck piece or accessory. Send a message and the team will reply by email." />
      <h1>Talk to SAZAH</h1>
      <div className="support-body">
        <SupportNav />
        <div>
          {state.status === 'sent' ? (
            <div className="contact-done" role="status">
              <h2>Your message is with us</h2>
              <p>Thank you for writing. We will reply to the email address you gave.</p>
            </div>
          ) : site.connected ? (
            <form className="contact-form" onSubmit={send}>
              {piece && <p className="contact-piece">About <strong>{piece.name}</strong></p>}
              <label htmlFor="contact-name">Name<input {...field('name')} required maxLength={80} autoComplete="name" /></label>
              <label htmlFor="contact-email">Email<input {...field('email')} type="email" required maxLength={190} autoComplete="email" /></label>
              <label htmlFor="contact-phone">Phone (optional)<input {...field('phone')} type="tel" maxLength={30} autoComplete="tel" /></label>
              <label htmlFor="contact-message">Message<textarea {...field('message')} required maxLength={3000} rows={6} /></label>
              <label className="contact-trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
              {state.status === 'error' && <p className="contact-error" id="contact-error" role="alert">{state.message}</p>}
              <button className="button" type="submit" disabled={state.status === 'sending'}>{state.status === 'sending' ? 'Sending…' : 'Send Message'}</button>
            </form>
          ) : !email && !phone && <p className="support-lead">Contact details will be here soon.</p>}
          {(email || phone || address) && (
            <dl className="contact-details">
              {email && <div><dt>Email</dt><dd><a href={`mailto:${email}`}>{email}</a></dd></div>}
              {phone && <div><dt>Phone</dt><dd><a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{phone}</a></dd></div>}
              {address && <div><dt>Address</dt><dd>{address}</dd></div>}
            </dl>
          )}
        </div>
      </div>
    </section>
  )
}
