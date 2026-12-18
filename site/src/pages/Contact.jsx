import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { site } from '../../../src/content/live.js'
import { callLink, sendMessage } from '../contact.js'
import { pieces } from '../pieces.js'
import Social from '../parts/Social.jsx'
import { HelpNav } from './Support.jsx'

export default function Contact() {
  const [params] = useSearchParams()
  const piece = pieces().find((p) => p.slug === params.get('piece'))
  const [state, setState] = useState({ status: 'idle' })
  const { email, phone, address } = site.contact

  async function send(event) {
    event.preventDefault()
    const form = event.currentTarget
    setState({ status: 'sending' })
    const problem = await sendMessage({ ...Object.fromEntries(new FormData(form)), piece: piece?.slug ?? '' })
    setState(problem ? { status: 'error', ...problem } : { status: 'sent' })
    form.elements[problem?.field]?.focus()
  }
  const field = (name) => ({
    id: `contact-${name}`, name,
    'aria-invalid': state.field === name || undefined,
    'aria-describedby': state.field === name ? 'contact-error' : undefined,
  })

  return (
    <section className="help wrap">
      <title>Contact | SAZAH</title>
      <meta name="description" content="Ask SAZAH about a hijab, bracelet, neck piece or accessory. Send a message and the team will reply by email." />
      <h1>Talk to SAZAH</h1>
      <HelpNav />
      <div className="help-body">
        {state.status === 'sent' ? (
          <div role="status">
            <h2>Your message is with us</h2>
            <p>Thank you for writing. We will reply to the email address you gave.</p>
          </div>
        ) : site.connected ? (
          <form onSubmit={send}>
            {piece && <p>About <strong>{piece.name}</strong></p>}
            <label htmlFor="contact-name">Name<input {...field('name')} required maxLength={80} autoComplete="name" /></label>
            <label htmlFor="contact-email">Email<input {...field('email')} type="email" required maxLength={190} autoComplete="email" /></label>
            <label htmlFor="contact-phone">Phone (optional)<input {...field('phone')} type="tel" maxLength={30} autoComplete="tel" /></label>
            <label htmlFor="contact-message">Message<textarea {...field('message')} required maxLength={3000} rows={5} /></label>
            <label className="trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
            {state.status === 'error' && <p className="form-error" id="contact-error" role="alert">{state.message}</p>}
            <button className="button" type="submit" disabled={state.status === 'sending'}>{state.status === 'sending' ? 'Sending…' : 'Send Message'}</button>
          </form>
        ) : !email && !phone && <p>Contact details will be here soon.</p>}
        {(email || phone || address) && (
          <dl>
            {email && <div><dt>Email</dt><dd><a href={`mailto:${email}`}>{email}</a></dd></div>}
            {phone && <div><dt>Phone</dt><dd><a href={callLink(phone)}>{phone}</a></dd></div>}
            {address && <div><dt>Address</dt><dd>{address}</dd></div>}
          </dl>
        )}
        <Social />
      </div>
    </section>
  )
}
