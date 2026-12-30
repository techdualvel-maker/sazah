import { useEffect } from 'react'
import { Navigate, NavLink, useLocation, useParams } from 'react-router'
import RichText from '../../src/components/RichText.jsx'
import { site } from '../../src/content/live.js'
import { whatsapp } from '../../site/src/contact.js'
import { Key } from './Shell.jsx'
import artwork from './img/logo-artwork.webp'

export function About() {
  const { about } = site
  const { story, mark, philosophy, values, closing } = about
  const { hash } = useLocation()
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView() }, [hash])
  return (
    <>
      <title>{`${about.pageTitle} (demo)`}</title>
      <section className="open wrap"><h1>{about.title}</h1><p>{about.lead}</p></section>
      {/* The artwork exactly as supplied, on its own silk, never cropped. */}
      <img className="artwork" src={artwork} alt="The SAZAH logo in gold on silk" width="2200" height="736" />
      <section className="mark wrap">
        <h2>{mark.title}</h2>
        <ul>{mark.items.map((m) => <li key={m.name}><h3>{m.name}</h3><p>{m.text}</p></li>)}</ul>
      </section>
      <section className="pair"><div className="wrap">
        <div><h2>{story.title}</h2><p>{story.text}</p></div>
        <div id="philosophy"><h2>{philosophy.title}</h2><p>{philosophy.text}</p></div>
      </div></section>
      <section className="values wrap">
        <h2>{values.title}</h2>
        <dl>{values.items.map((v) => <div key={v.name}><dt>{v.name}</dt><dd>{v.text}</dd></div>)}</dl>
        <Key to={closing.button.to}>{closing.button.label}</Key>
      </section>
    </>
  )
}

export function Contact() {
  const { email, phone, address } = site.contact
  const chat = whatsapp('Hello SAZAH, I have a question.')
  return (
    <section className="open is-contact wrap">
      <title>Contact | SAZAH (demo)</title>
      <h1>Talk to SAZAH</h1>
      <ul>
        {chat && <li><span>WhatsApp</span><a href={chat} target="_blank" rel="noreferrer">Start a chat</a></li>}
        {phone && <li><span>Phone</span><a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{phone}</a></li>}
        {email && <li><span>Email</span><a href={`mailto:${email}`}>{email}</a></li>}
        {address && <li><span>Address</span><p>{address}</p></li>}
      </ul>
    </section>
  )
}

export function Support() {
  const { slug } = useParams()
  const page = site.support.find((p) => p.slug === slug)
  if (slug && !page) return <Navigate to="/support" replace />
  return (
    <section className="open is-help wrap">
      <title>{`${page?.title ?? 'Support'} | SAZAH (demo)`}</title>
      <h1>{page?.title ?? 'How Can We Help?'}</h1>
      {page ? <RichText text={page.body} /> : <nav aria-label="Support">{site.support.map((p) => <NavLink key={p.slug} to={`/support/${p.slug}`}>{p.title}</NavLink>)}</nav>}
      <Key to="/contact">Talk to SAZAH</Key>
    </section>
  )
}
