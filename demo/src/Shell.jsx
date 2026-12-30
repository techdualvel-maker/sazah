import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { site } from '../../src/content/live.js'
import { whatsapp } from '../../site/src/contact.js'
import Social, { Mark } from '../../site/src/parts/Social.jsx'
import { pieces } from './pieces.js'
import logo from './img/logo.webp'

/** The supplied logo, always whole: monogram, divider and SAZAH together. */
export const Logo = ({ alt = 'SAZAH, Grace in Every Detail', eager }) => <img className="logo" src={logo} alt={alt} width="1600" height="383" loading={eager ? 'eager' : 'lazy'} />
export const Go = ({ to, children }) => <Link className="go" to={to} viewTransition>{children}</Link>
export const Key = ({ to, href, children }) => (href
  ? <a className="key" href={href} target="_blank" rel="noreferrer">{children}</a>
  : <Link className="key" to={to} viewTransition>{children}</Link>)

function Header() {
  const { pathname } = useLocation()
  const [solid, setSolid] = useState(false)
  const menu = useRef(null)
  useEffect(() => {
    // Clear on arrival; as soon as the page moves, a solid panel keeps the logo apart from what passes under it.
    const check = () => setSolid(window.scrollY > 12)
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
  const links = site.header.menu.filter((m) => m.show).map(({ to, label }) => (to.startsWith('/')
    ? <NavLink key={to} to={to} end={to === '/'} viewTransition onClick={() => menu.current?.close()}>{label}</NavLink>
    : <a key={to} href={to} target="_blank" rel="noreferrer">{label}</a>))
  const { announcement } = site.header
  return (
    <header className={`head${solid ? ' is-solid' : ''}`}>
      {announcement.show && announcement.text && <p className="head-news">{announcement.text} {announcement.label && announcement.to && <a href={announcement.to}>{announcement.label}</a>}</p>}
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
  const { contact, support, footer, header, settings } = site
  const Leads = ({ to, label }) => (to.startsWith('/') ? <Link to={to} viewTransition>{label}</Link> : <a href={to} target="_blank" rel="noreferrer">{label}</a>)
  return (
    <footer className="foot">
      <div className="wrap">
        <Logo />
        <nav aria-label="Footer">
          {footer.showMenu && header.menu.filter((m) => m.show).map((m) => <Leads key={m.to} {...m} />)}
          {footer.showSupport && support.map((p) => <Link key={p.slug} to={`/support/${p.slug}`} viewTransition>{p.title}</Link>)}
          {footer.links.map((l) => <Leads key={l.to} {...l} />)}
        </nav>
        <address>
          {contact.phone && <a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}>{contact.phone}</a>}
          {contact.email && <a href={`mailto:${contact.email}`}>{contact.email}</a>}
          {contact.address && <span>{contact.address}</span>}
          {footer.showSocial && <Social />}
        </address>
        <p>© {new Date().getFullYear()} {settings.siteName}. {footer.note} The pieces shown are 3D illustrations, not photographs of SAZAH’s stock. Powered by <a href="https://www.dualvel.com" target="_blank" rel="noopener">DualVel</a></p>
      </div>
    </footer>
  )
}

/** Always at hand, bottom right. On a product's page the message names that product. */
function Chat() {
  const slug = useLocation().pathname.match(/^\/products\/([^/]+)/)?.[1]
  const piece = pieces().find((p) => p.slug === slug)
  const { show, message, product } = site.settings.chat
  const to = whatsapp(piece ? `${product} *${piece.name}*.` : message)
  return show && to && <a className="chat" href={to} target="_blank" rel="noreferrer" aria-label="Chat with SAZAH on WhatsApp"><Mark name="WhatsApp" size={28} /></a>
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
