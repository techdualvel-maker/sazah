import { useEffect, useState } from 'react'
import { Navigate, NavLink, useLocation, useParams, useSearchParams } from 'react-router'
import RichText from '../../src/components/RichText.jsx'
import { site } from '../../src/content/live.js'
import { formOf, placed } from '../../src/content/settings.js'
import { sendMessage, whatsapp } from '../../site/src/contact.js'
import Questions from '../../site/src/parts/Questions.jsx'
import Social from '../../site/src/parts/Social.jsx'
import { pieces } from './pieces.js'
import { Sections } from './Sections.jsx'
import { Key } from './Shell.jsx'
import artwork from './img/logo-artwork.webp'

const parts = {
  mark: () => {
    const { mark } = site.about
    return <div className="mark wrap"><h2>{mark.title}</h2><ul>{mark.items.map((m, i) => <li key={i}><h3>{m.name}</h3><p>{m.text}</p></li>)}</ul></div>
  },
  story: () => {
    const { story } = site.about
    return <div><h3>{story.label}</h3><h2>{story.title}</h2><p>{story.text}</p></div>
  },
  philosophy: () => {
    const { philosophy } = site.about
    return <div id="philosophy">{philosophy.image && <img src={philosophy.image} alt={site.alts[philosophy.image] ?? ''} loading="lazy" />}<h3>{philosophy.label}</h3><h2>{philosophy.title}</h2><p>{philosophy.text}</p></div>
  },
  values: () => {
    const { values } = site.about
    return <><h2>{values.title}</h2><dl>{values.items.map((v, i) => <div key={i}><dt>{v.name}</dt><dd>{v.text}</dd></div>)}</dl></>
  },
  closing: () => {
    const { closing } = site.about
    return <div className="values-end"><h2>{closing.title}</h2><Key to={closing.button.to}>{closing.button.label}</Key></div>
  },
}
const joins = { story: 'pair wrap', philosophy: 'pair wrap', values: 'values wrap', closing: 'values wrap' }

export function About() {
  const { about, look } = site
  const { hash } = useLocation()
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView() }, [hash])
  return (
    <>
      <title>{about.pageTitle}</title>
      <meta name="description" content={about.meta} />
      <section className="open wrap"><h1>{about.title}</h1><p>{about.lead}</p></section>
      {/* The artwork exactly as supplied, on its own silk, never cropped. */}
      {look.artwork ? <img className="artwork" src={look.artwork} alt={site.alts[look.artwork] ?? ''} />
        : <img className="artwork" src={artwork} alt="The SAZAH logo in gold on silk" width="2200" height="736" />}
      <Sections list={placed(site.sections, 'about')} parts={parts} joins={joins} />
    </>
  )
}

const Topics = () => (
  <nav className="topics" aria-label="Support">
    <NavLink to="/contact" viewTransition>{site.labels.contact}</NavLink>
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
  const say = site.labels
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
          {chat && <li><span>{say.whatsapp}</span><a href={chat} target="_blank" rel="noreferrer">{say.startChat}</a></li>}
          {phone && <li><span>{say.phone}</span><a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{phone}</a></li>}
          {email && <li><span>{say.email}</span><a href={`mailto:${email}`}>{email}</a></li>}
          {address && <li><span>{say.address}</span>{map ? <a href={map} target="_blank" rel="noreferrer">{address}</a> : <p>{address}</p>}</li>}
          {hours && <li><span>{say.open}</span><p>{hours}</p></li>}
        </ul>
        <Social />
      </div>
      {state.status === 'sent' ? (
        <div className="contact-form" role="status"><h2>{questions.doneTitle}</h2><p>{questions.doneText}</p></div>
      ) : site.connected && (
        <form className="contact-form" onSubmit={send}>
          {piece && <p>{say.about} <strong>{piece.name}</strong></p>}
          <Questions form={questions} prefix="contact" wrong={state.field} skip={piece ? ['piece'] : []} rows={5} />
          {state.status === 'error' && <p id="contact-error" role="alert">{state.message}</p>}
          <button className="key" type="submit" disabled={state.status === 'sending'}>{state.status === 'sending' ? say.sending : questions.button || say.send}</button>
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
      <title>{page ? `${page.title} | ${site.settings.siteName}` : copy.pageTitle}</title>
      <meta name="description" content={page?.meta || copy.meta} />
      <h1>{page?.title ?? copy.title}</h1>
      <Topics />
      <div>{page ? <RichText text={page.body} /> : <p>{copy.text}</p>}<Key to="/contact">{site.labels.contactUs}</Key></div>
    </section>
  )
}
