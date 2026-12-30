import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { site } from '../../src/content/live.js'
import { whatsapp } from '../../site/src/contact.js'
import logo from './img/logo.webp'

/** The supplied logo, always whole: monogram, divider and SAZAH together. */
export const Logo = ({ alt = 'SAZAH', eager }) => <img className="logo" src={logo} alt={alt} width="1600" height="383" loading={eager ? 'eager' : 'lazy'} />
export const Go = ({ to, children }) => <Link className="go" to={to} viewTransition>{children}</Link>
export const Key = ({ to, href, children }) => (href
  ? <a className="key" href={href} target="_blank" rel="noreferrer">{children}</a>
  : <Link className="key" to={to} viewTransition>{children}</Link>)

function Header() {
  const { pathname } = useLocation()
  const [solid, setSolid] = useState(false)
  const menu = useRef(null)
  useEffect(() => {
    // Over the 3D film the header stays clear; over ordinary sections it gets a ground.
    const check = () => {
      const film = document.querySelector('.film')
      setSolid(film ? film.getBoundingClientRect().bottom < 90 : window.scrollY > 30)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [pathname])
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 821px)')
    const close = () => wide.matches && menu.current?.close()
    wide.addEventListener('change', close)
    return () => wide.removeEventListener('change', close)
  }, [])
  const links = site.nav.map(({ to, label }) => <NavLink key={to} to={to} end={to === '/'} viewTransition onClick={() => menu.current?.close()}>{label}</NavLink>)
  return (
    <header className={`head${solid ? ' is-solid' : ''}`}>
      <Link to="/" viewTransition aria-label="SAZAH home"><Logo alt="" eager /></Link>
      <nav aria-label="Main">{links}</nav>
      <button type="button" className="head-menu" aria-haspopup="dialog" onClick={() => menu.current.showModal()}>Menu</button>
      <dialog className="menu" ref={menu} aria-label="Menu">
        <div><Logo alt="" /><button type="button" onClick={() => menu.current.close()}>Close</button></div>
        <nav aria-label="Menu">{links}</nav>
      </dialog>
    </header>
  )
}

function Footer() {
  const { contact, nav, support, brand } = site
  const chat = whatsapp('Hello SAZAH, I have a question.')
  return (
    <footer className="foot">
      <div className="wrap">
        <Logo />
        <nav aria-label="Footer">
          {nav.map(({ to, label }) => <Link key={to} to={to} viewTransition>{label}</Link>)}
          {support.map((p) => <Link key={p.slug} to={`/support/${p.slug}`} viewTransition>{p.title}</Link>)}
        </nav>
        <address>
          {chat && <a href={chat} target="_blank" rel="noreferrer">WhatsApp</a>}
          {contact.phone && <a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}>{contact.phone}</a>}
          {contact.email && <a href={`mailto:${contact.email}`}>{contact.email}</a>}
        </address>
        <p>© {new Date().getFullYear()} {brand.name}. Design demo: the pieces shown are 3D concepts, not photographs of SAZAH’s stock.</p>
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
