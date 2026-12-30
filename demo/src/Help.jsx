import { useState } from 'react'
import { Navigate, NavLink, useParams, useSearchParams } from 'react-router'
import RichText from '../../src/components/RichText.jsx'
import { site } from '../../src/content/live.js'
import { useProducts } from '../../src/content/useProducts.js'
import { Button } from './parts.jsx'

const Topics = () => (
  <nav className="topics" aria-label="Support">
    <NavLink to="/contact" viewTransition>Contact</NavLink>
    {site.support.map((p) => <NavLink key={p.slug} to={`/support/${p.slug}`} viewTransition>{p.title}</NavLink>)}
    <Details />
  </nav>
)

function Details() {
  const { email, phone } = site.contact
  return <>
    {phone && <a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{phone}</a>}
    {email && <a href={`mailto:${email}`}>{email}</a>}
  </>
}

/** Looks and behaves like the real form, but the demo never sends anything to SAZAH's inbox. */
export function Contact() {
  const [params] = useSearchParams()
  const { items } = useProducts()
  const piece = items.find((p) => p.slug === params.get('piece'))
  const [done, setDone] = useState(false)
  return (
    <section className="help wrap">
      <title>Contact | SAZAH (demo)</title>
      <h1>Talk to SAZAH</h1>
      <Topics />
      {done ? (
        <div role="status"><h2>That is how sending will feel</h2><p>This is the design demo, so your message was not sent. On the finished site it goes straight to the SAZAH team.</p></div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); setDone(true) }}>
          {piece && <p>About <strong>{piece.name}</strong></p>}
          <label htmlFor="c-name">Name<input id="c-name" name="name" required maxLength={80} autoComplete="name" /></label>
          <label htmlFor="c-email">Email<input id="c-email" name="email" type="email" required maxLength={190} autoComplete="email" /></label>
          <label htmlFor="c-phone">Phone (optional)<input id="c-phone" name="phone" type="tel" maxLength={30} autoComplete="tel" /></label>
          <label htmlFor="c-message">Message<textarea id="c-message" name="message" required maxLength={3000} rows={5} /></label>
          <button className="btn" type="submit"><span>Send Message</span></button>
        </form>
      )}
    </section>
  )
}

export function Support() {
  const { slug } = useParams()
  const page = site.support.find((p) => p.slug === slug)
  if (slug && !page) return <Navigate to="/support" replace />
  return (
    <section className="help wrap">
      <title>{`${page?.title ?? 'Support'} | SAZAH (demo)`}</title>
      <h1>{page?.title ?? 'How Can We Help?'}</h1>
      <Topics />
      <div>
        {page ? <RichText text={page.body} /> : <p>Choose a topic, or send us a message and we will reply by email.</p>}
        <Button to="/contact">Contact SAZAH</Button>
      </div>
    </section>
  )
}
