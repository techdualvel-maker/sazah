import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { site } from '../../src/content/live.js'
import full from './img/logo-full.webp'
import monogram from './img/monogram.webp'
import wordmark from './img/wordmark.webp'

function Header() {
  const { pathname } = useLocation()
  const [solid, setSolid] = useState(false)
  const menu = useRef(null)

  useEffect(() => {
    const update = () => setSolid(window.scrollY > 40)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [pathname])

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 761px)')
    const close = () => wide.matches && menu.current?.close()
    wide.addEventListener('change', close)
    return () => wide.removeEventListener('change', close)
  }, [])

  const links = site.nav.map(({ to, label }) => (
    <NavLink key={to} to={to} end={to === '/'} viewTransition onClick={() => menu.current?.close()}>{label}</NavLink>
  ))
  return (
    <header className={`top${solid ? ' is-solid' : ''}`}>
      <Link className="top-logo" to="/" viewTransition aria-label="SAZAH home"><img src={wordmark} alt="" width="1200" height="391" /></Link>
      <nav className="top-nav" aria-label="Main">{links}</nav>
      <button className="menu-open" type="button" aria-haspopup="dialog" onClick={() => menu.current.showModal()}>Menu</button>
      <dialog className="menu" ref={menu} aria-label="Menu">
        <button type="button" className="menu-close" onClick={() => menu.current.close()}>Close</button>
        <nav aria-label="Menu">{links}</nav>
        <img src={monogram} alt="" width="780" height="647" />
      </dialog>
    </header>
  )
}

function Footer() {
  const { brand, contact, nav, support } = site
  const social = contact.social.filter((s) => s.url)
  return (
    <footer className="foot">
      <div className="wrap foot-main">
        <img className="foot-logo" src={full} alt={brand.name} width="1600" height="383" loading="lazy" />
        <nav aria-label="Footer">
          <h2>Explore</h2>
          <ul>{nav.map(({ to, label }) => <li key={to}><Link to={to} viewTransition>{label}</Link></li>)}</ul>
        </nav>
        <nav aria-label="Support">
          <h2>Support</h2>
          <ul>
            {support.map((p) => <li key={p.slug}><Link to={`/support/${p.slug}`} viewTransition>{p.title}</Link></li>)}
            <li><Link to="/contact" viewTransition>Send a message</Link></li>
          </ul>
        </nav>
        {(contact.email || contact.phone || social.length > 0) && (
          <div>
            <h2>Contact</h2>
            <ul>
              {contact.email && <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>}
              {contact.phone && <li><a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}>{contact.phone}</a></li>}
              {social.map((s) => <li key={s.label}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a></li>)}
            </ul>
          </div>
        )}
      </div>
      <div className="wrap foot-base">
        <p>© {new Date().getFullYear()} {brand.name}. All rights reserved.</p>
        <p>Design demo. The product pictures are computer-made concepts, not photographs of SAZAH pieces.</p>
      </div>
    </footer>
  )
}

export default function Layout() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}><Outlet /></main>
      <Footer />
      <ScrollRestoration />
    </>
  )
}
