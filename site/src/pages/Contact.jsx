import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { site } from '../../../src/content/live.js'
import { formOf } from '../../../src/content/settings.js'
import { callLink, sendMessage } from '../contact.js'
import { pieces } from '../pieces.js'
import Questions from '../parts/Questions.jsx'
import Social from '../parts/Social.jsx'
import { HelpNav } from './Support.jsx'

export default function Contact() {
  const [params] = useSearchParams()
  const piece = pieces().find((p) => p.slug === params.get('piece'))
  const [state, setState] = useState({ status: 'idle' })
  const { email, phone, address, hours, map } = site.contact
  const copy = site.contactPage
  const questions = formOf(site.forms, 'contact')

  async function send(event) {
    event.preventDefault()
    const form = event.currentTarget
    setState({ status: 'sending' })
    const values = Object.fromEntries(new FormData(form))
    const problem = await sendMessage('contact', { ...values, piece: piece?.slug ?? values.piece ?? '' })
    setState(problem ? { status: 'error', ...problem } : { status: 'sent' })
    form.elements[problem?.field]?.focus()
  }
  return (
    <section className="help wrap">
      <title>{copy.pageTitle}</title>
      <meta name="description" content={copy.meta} />
      <h1>{copy.title}</h1>
      <HelpNav />
      <div className="help-body">
        {copy.text && <p>{copy.text}</p>}
        {state.status === 'sent' ? (
          <div role="status">
            <h2>{questions.doneTitle}</h2>
            <p>{questions.doneText}</p>
          </div>
        ) : site.connected ? (
          <form onSubmit={send}>
            {piece && <p>About <strong>{piece.name}</strong></p>}
            <Questions form={questions} prefix="contact" wrong={state.field} skip={piece ? ['piece'] : []} rows={5} />
            {state.status === 'error' && <p className="form-error" id="contact-error" role="alert">{state.message}</p>}
            <button className="button" type="submit" disabled={state.status === 'sending'}>{state.status === 'sending' ? 'Sending…' : questions.button || 'Send Message'}</button>
          </form>
        ) : !email && !phone && <p>Contact details will be here soon.</p>}
        {(email || phone || address || hours) && (
          <dl>
            {email && <div><dt>Email</dt><dd><a href={`mailto:${email}`}>{email}</a></dd></div>}
            {phone && <div><dt>Phone</dt><dd><a href={callLink(phone)}>{phone}</a></dd></div>}
            {address && <div><dt>Address</dt><dd>{map ? <a href={map} target="_blank" rel="noreferrer">{address}</a> : address}</dd></div>}
            {hours && <div><dt>Open</dt><dd>{hours}</dd></div>}
          </dl>
        )}
        <Social />
      </div>
    </section>
  )
}
