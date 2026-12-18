import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import logo from '../../src/assets/brand/sazah-logo.webp' // the official file, used exactly as it is
import { site } from '../../src/content/live.js'
import { callLink, whatsapp } from './contact.js'
import { pieces } from './pieces.js'
import Social, { Mark } from './parts/Social.jsx'

const order = ['/', '/products', '/about', '/contact']
const nav = () => [...site.nav].sort((a, b) => order.indexOf(a.to) - order.indexOf(b.to))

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

  const links = nav().map(({ to, label }) => (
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
  const { brand, contact, support } = site
  return (
    <footer className="footer">
      <div className="wrap">
        <Logo />
        <nav aria-label="Footer">
          <ul>{nav().map(({ to, label }) => <li key={to}><Link to={to} viewTransition>{label}</Link></li>)}</ul>
        </nav>
        <nav aria-label="Support">
          <ul>{support.map((p) => <li key={p.slug}><Link to={`/support/${p.slug}`} viewTransition>{p.title}</Link></li>)}</ul>
        </nav>
        <div className="footer-contact">
          <ul>
            {contact.phone && <li><a href={callLink(contact.phone)}>{contact.phone}</a></li>}
            {contact.email && <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>}
            {contact.address && <li>{contact.address}</li>}
          </ul>
          <Social />
        </div>
        <div className="footer-base">
          <p>© {new Date().getFullYear()} {brand.name}. All rights reserved.</p>
          <p>Powered by <a href="https://www.dualvel.com" target="_blank" rel="noopener">DualVel</a></p>
        </div>
      </div>
    </footer>
  )
}

/** Always at hand, bottom right. On a product's page the message names that product. */
function Chat() {
  const slug = useLocation().pathname.match(/^\/products\/([^/]+)/)?.[1]
  const piece = pieces().find((p) => p.slug === slug)
  const to = whatsapp(piece ? `Hello SAZAH, I would like to know more about *${piece.name}*.` : 'Hello SAZAH, I would like to know more about your collection.')
  return to && <a className="chat" href={to} target="_blank" rel="noreferrer" aria-label="Chat with SAZAH on WhatsApp"><Mark name="WhatsApp" size={32} /></a>
}

export default function Shell() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}><Outlet /></main>
      <Footer />
      <Chat />
      <ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname : l.key)} />
    </>
  )
}
