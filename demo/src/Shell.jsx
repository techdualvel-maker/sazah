import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { site } from '../../src/content/live.js'
import { isAdminBrowser } from '../../src/content/sources.js'
import { whatsapp } from '../../site/src/contact.js'
import { countVisit } from '../../site/src/visits.js'
import Social, { Mark } from '../../site/src/parts/Social.jsx'
import { pieces } from './pieces.js'
import logo from './img/logo.webp'

/** The supplied logo, always whole: monogram, divider and SAZAH together. */
export function Logo({ alt, eager }) {
  const own = site.look.logo // SAZAH's own upload, from the admin under Design
  const { siteName, tagline } = site.settings
  return <img className="logo" src={own || logo} alt={alt ?? [siteName, tagline].filter(Boolean).join(', ')} {...(own ? {} : { width: 1600, height: 383 })} loading={eager ? 'eager' : 'lazy'} />
}
export const Go = ({ to, children }) => (to.startsWith('/')
  ? <Link className="go" to={to} viewTransition>{children}</Link>
  : <a className="go" href={to} target="_blank" rel="noreferrer">{children}</a>)
export const Key = ({ to, href = to?.startsWith('/') ? null : to, children }) => (href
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
  const { header } = site
  const { announcement, button } = header
  const target = button.action === 'whatsapp' ? whatsapp(site.settings.chat.message) : button.to
  if (button.show && target) links.push(target.startsWith('/') ? <Link key="button" to={target} viewTransition onClick={() => menu.current?.close()}>{button.label}</Link> : <a key="button" href={target} target="_blank" rel="noreferrer">{button.label}</a>)
  return (
    <header className={`head${solid && site.header.sticky ? ' is-solid' : ''}${site.header.sticky ? '' : ' is-still'}${pathname === '/' || pathname.startsWith('/products/') ? ' is-over' : ''}`}>
      {announcement.show && announcement.text && <p className="head-news">{announcement.text} {announcement.label && announcement.to && <a href={announcement.to}>{announcement.label}</a>}</p>}
      <Link to="/" viewTransition aria-label={`${site.settings.siteName}: ${header.menu.find((m) => m.to === '/')?.label ?? 'Home'}`}><Logo alt="" eager /></Link>
      <nav aria-label="Main">{links}</nav>
      <button type="button" className="head-menu" aria-haspopup="dialog" onClick={() => menu.current.showModal()}>{site.labels.menu}</button>
      <dialog className="menu" ref={menu} aria-label="Menu">
        <div><Logo alt="" /><button type="button" onClick={() => menu.current.close()}>{site.labels.close}</button></div>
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
        <p>© {new Date().getFullYear()} {settings.siteName}. {footer.note} {site.labels.footerNote} Powered by <a href="https://www.dualvel.com" target="_blank" rel="noopener">DualVel</a></p>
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

/** Shown to visitors while the website is closed for changes. Signed-in administrators still see the site. */
function Closed() {
  const { title, text } = site.settings.maintenance
  return (
    <main className="closed">
      <title>{title}</title>
      <Logo eager />
      <h1>{title}</h1>
      <p>{text}</p>
      <Social />
    </main>
  )
}

export default function Shell() {
  const { pathname } = useLocation()
  const closed = site.settings.maintenance.on && !isAdminBrowser()
  useEffect(() => { if (!closed) countVisit(pathname) }, [pathname, closed])
  if (closed) return <Closed />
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
