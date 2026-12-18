import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import logo from '../../src/assets/brand/sazah-logo.webp' // the official file, used exactly as it is
import { site } from '../../src/content/live.js'

export const Logo = () => <img className="logo" src={logo} width="1197" height="604" alt={`${site.brand.name}, ${site.brand.tagline}`} />

export const Arrow = ({ back }) => (
  <svg className={`arrow${back ? ' is-back' : ''}`} width="26" height="14" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M0 7h24M18 1c1 3.500 3 5.200 6.500 6C21 7.800 19 9.500 18 13" />
  </svg>
)
export const Go = ({ to, children }) => <Link className="go" to={to} viewTransition><span>{children}</span><Arrow /></Link>
export const Button = ({ to, children, quiet }) => <Link className={`button${quiet ? ' is-quiet' : ''}`} to={to} viewTransition>{children}</Link>

function Header() {
  const [compact, setCompact] = useState(false)
  const menu = useRef(null)
  const { pathname } = useLocation()

  useEffect(() => {
    const update = () => setCompact(window.scrollY > 40)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  useEffect(() => { menu.current?.close() }, [pathname])
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 801px)')
    const close = () => wide.matches && menu.current?.close()
    wide.addEventListener('change', close)
    return () => wide.removeEventListener('change', close)
  }, [])

  const links = site.nav.map(({ to, label }) => (
    <NavLink key={to} to={to} end={to === '/'} viewTransition onClick={() => menu.current?.close()}>{label}</NavLink>
  ))
  return (
    <header className={`header${compact ? ' is-compact' : ''}`}>
      <Link className="header-logo" to="/" viewTransition aria-label="SAZAH home"><Logo /></Link>
      <nav className="header-nav" aria-label="Main">{links}</nav>
      <button className="menu-button" type="button" aria-haspopup="dialog" onClick={() => menu.current.showModal()}>Menu</button>
      <dialog className="menu" ref={menu} aria-label="Menu">
        <div className="menu-top">
          <Logo />
          <button type="button" onClick={() => menu.current.close()}>Close</button>
        </div>
        <nav aria-label="Menu">{links}</nav>
      </dialog>
    </header>
  )
}

function Footer() {
  const { brand, contact, nav, support } = site
  const social = contact.social.filter((s) => s.url)
  return (
    <footer className="footer">
      <div className="wrap">
        <Logo />
        <nav aria-label="Footer">
          <ul>{nav.map(({ to, label }) => <li key={to}><Link to={to} viewTransition>{label}</Link></li>)}</ul>
        </nav>
        <nav aria-label="Support">
          <ul>{support.map((p) => <li key={p.slug}><Link to={`/support/${p.slug}`} viewTransition>{p.title}</Link></li>)}</ul>
        </nav>
        {(contact.email || contact.phone || contact.address || social.length > 0) && (
          <ul>
            {contact.email && <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>}
            {contact.phone && <li><a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}>{contact.phone}</a></li>}
            {contact.address && <li>{contact.address}</li>}
            {social.map(({ label, url }) => <li key={label}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>)}
          </ul>
        )}
        <p>© {new Date().getFullYear()} {brand.name}. All rights reserved.</p>
      </div>
    </footer>
  )
}

export default function Shell() {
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
