import { useEffect, useState } from 'react'
import { Navigate, NavLink, useLocation, useParams, useSearchParams } from 'react-router'
import RichText from '../../src/components/RichText.jsx'
import { site } from '../../src/content/live.js'
import { arranged, formOf } from '../../src/content/settings.js'
import { sendMessage, whatsapp } from '../../site/src/contact.js'
import Questions from '../../site/src/parts/Questions.jsx'
import Reviews from '../../site/src/parts/Reviews.jsx'
import Social from '../../site/src/parts/Social.jsx'
import { pieces } from './pieces.js'
import { Key } from './Shell.jsx'
import artwork from './img/logo-artwork.webp'

export function About() {
  const { about } = site
  const { story, mark, philosophy, values, closing } = about
  const shown = Object.fromEntries(arranged(site.layout.about, 'about').map((s) => [s.id, s.show]))
  const { hash } = useLocation()
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView() }, [hash])
  return (
    <>
      <title>{about.pageTitle}</title>
      <meta name="description" content={about.meta} />
      <section className="open wrap"><h1>{about.title}</h1><p>{about.lead}</p></section>
      {/* The artwork exactly as supplied, on its own silk, never cropped. */}
      <img className="artwork" src={artwork} alt="The SAZAH logo in gold on silk" width="2200" height="736" />
      {shown.mark && <section className="mark wrap">
        <h2>{mark.title}</h2>
        <ul>{mark.items.map((m) => <li key={m.name}><h3>{m.name}</h3><p>{m.text}</p></li>)}</ul>
      </section>}
      {(shown.story || shown.philosophy) && <section className="pair"><div className="wrap">
        {shown.story && <div><h3>{story.label}</h3><h2>{story.title}</h2><p>{story.text}</p></div>}
        {shown.philosophy && <div id="philosophy"><h3>{philosophy.label}</h3><h2>{philosophy.title}</h2><p>{philosophy.text}</p></div>}
      </div></section>}
      {(shown.values || shown.closing) && <section className="values wrap">
        {shown.values && <><h2>{values.title}</h2><dl>{values.items.map((v) => <div key={v.name}><dt>{v.name}</dt><dd>{v.text}</dd></div>)}</dl></>}
        {shown.closing && <div className="values-end"><h2>{closing.title}</h2><Key to={closing.button.to}>{closing.button.label}</Key></div>}
      </section>}
      {shown.reviews && <Reviews />}
    </>
  )
}

const Topics = () => (
  <nav className="topics" aria-label="Support">
    <NavLink to="/contact" viewTransition>Contact</NavLink>
    {site.support.map((p) => <NavLink key={p.slug} to={`/support/${p.slug}`} viewTransition>{p.title}</NavLink>)}
  </nav>
)

/** Messages arrive in the admin, under Leads. */
export function Contact() {
  const [params] = useSearchParams()
  const piece = pieces().find((p) => p.slug === params.get('piece'))
  const [state, setState] = useState({ status: 'idle' })
  const { email, phone, address, hours, map } = site.contact
  const copy = site.contactPage
  const questions = formOf(site.forms, 'contact')
  const chat = whatsapp(site.settings.chat.message)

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
    <section className="open is-contact wrap">
      <title>{copy.pageTitle}</title>
      <meta name="description" content={copy.meta} />
      <h1>{copy.title}</h1>
      <Topics />
      <div className="contact-ways">
        {copy.text && <p>{copy.text}</p>}
        <ul>
          {chat && <li><span>WhatsApp</span><a href={chat} target="_blank" rel="noreferrer">Start a chat</a></li>}
          {phone && <li><span>Phone</span><a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{phone}</a></li>}
          {email && <li><span>Email</span><a href={`mailto:${email}`}>{email}</a></li>}
          {address && <li><span>Address</span>{map ? <a href={map} target="_blank" rel="noreferrer">{address}</a> : <p>{address}</p>}</li>}
          {hours && <li><span>Open</span><p>{hours}</p></li>}
        </ul>
        <Social />
      </div>
      {state.status === 'sent' ? (
        <div className="contact-form" role="status"><h2>{questions.doneTitle}</h2><p>{questions.doneText}</p></div>
      ) : site.connected && (
        <form className="contact-form" onSubmit={send}>
          {piece && <p>About <strong>{piece.name}</strong></p>}
          <Questions form={questions} prefix="contact" wrong={state.field} skip={piece ? ['piece'] : []} rows={5} />
          {state.status === 'error' && <p id="contact-error" role="alert">{state.message}</p>}
          <button className="key" type="submit" disabled={state.status === 'sending'}>{state.status === 'sending' ? 'Sending…' : questions.button || 'Send Message'}</button>
        </form>
      )}
    </section>
  )
}

export function Support() {
  const { slug } = useParams()
  const copy = site.supportPage
  const page = site.support.find((p) => p.slug === slug)
  if (slug && !page) return <Navigate to="/support" replace />
  return (
    <section className="open is-help wrap">
      <title>{page ? `${page.title} | SAZAH` : copy.pageTitle}</title>
      <meta name="description" content={page?.meta || copy.meta} />
      <h1>{page?.title ?? copy.title}</h1>
      <Topics />
      <div>{page ? <RichText text={page.body} /> : <p>{copy.text}</p>}<Key to="/contact">Contact SAZAH</Key></div>
    </section>
  )
}
