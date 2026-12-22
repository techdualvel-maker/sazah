import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import logo from '../../src/assets/brand/sazah-logo.webp' // the official file, used exactly as it is
import { site } from '../../src/content/live.js'
import { isAdminBrowser } from '../../src/content/sources.js'
import { callLink, whatsapp } from './contact.js'
import { countVisit } from './visits.js'
import { pieces } from './pieces.js'
import Social, { Mark } from './parts/Social.jsx'

const nav = () => site.header.menu.filter((item) => item.show)

export const Logo = ({ place }) => {
  const { siteName, tagline, [place]: own } = site.settings
  return <img className="logo" src={own || logo} {...(!own && { width: 1197, height: 604 })} alt={[siteName, tagline].filter(Boolean).join(', ')} />
}

/** A link typed in the admin: a page of this website, or any other address. */
export const To = ({ to, children, ...rest }) => (to.startsWith('/')
  ? <Link to={to} viewTransition {...rest}>{children}</Link>
  : <a href={to} target="_blank" rel="noreferrer" {...rest}>{children}</a>)

export const Arrow = ({ back }) => (
  <svg className={`arrow${back ? ' is-back' : ''}`} width="26" height="14" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M0 7h24M18 1c1 3.500 3 5.200 6.500 6C21 7.800 19 9.500 18 13" />
  </svg>
)
export const Go = ({ to, children }) => <Link className="go" to={to} viewTransition><span>{children}</span><Arrow /></Link>
export const Button = ({ to, children, quiet }) => <Link className={`button${quiet ? ' is-quiet' : ''}`} to={to} viewTransition>{children}</Link>

function Announcement() {
  const { show, text, label, to } = site.header.announcement
  if (!show || !text) return null
  return <aside className="announcement" aria-label="Announcement"><p>{text} {label && to && <To to={to}>{label}</To>}</p></aside>
}

function HeaderButton() {
  const { show, label, action, to } = site.header.button
  const target = action === 'whatsapp' ? whatsapp(site.settings.chat.message) : to
  return show && target ? <To className="button" to={target}>{label}</To> : null
}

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

  const links = nav().map(({ to, label }, i) => (to.startsWith('/')
    ? <NavLink key={i} to={to} end={to === '/'} viewTransition onClick={() => menu.current?.close()}>{label}</NavLink>
    : <a key={i} href={to} target="_blank" rel="noreferrer">{label}</a>))
  return (
    <header className={`header${compact && site.header.sticky ? ' is-compact' : ''}${site.header.sticky ? '' : ' is-still'}`}>
      <Link className="header-logo" to="/" viewTransition aria-label={`${site.settings.siteName} home`}><Logo place="logoHeader" /></Link>
      <nav className="header-nav" aria-label="Main">{links}<HeaderButton /></nav>
      <button className="menu-button" type="button" aria-haspopup="dialog" onClick={() => menu.current.showModal()}>Menu</button>
      <dialog className="menu" ref={menu} aria-label="Menu">
        <div className="menu-top">
          <Logo place="logoHeader" />
          <button type="button" onClick={() => menu.current.close()}>Close</button>
        </div>
        <nav aria-label="Menu">{links}<HeaderButton /></nav>
      </dialog>
    </header>
  )
}

function Footer() {
  const { contact, support, footer, settings } = site
  return (
    <footer className="footer">
      <div className="wrap">
        <Logo place="logoFooter" />
        <nav aria-label="Footer">
          <ul>{footer.showMenu && nav().map(({ to, label }, i) => <li key={i}><To to={to}>{label}</To></li>)}</ul>
        </nav>
        <nav aria-label="Support">
          <ul>
            {footer.showSupport && support.map((p) => <li key={p.slug}><Link to={`/support/${p.slug}`} viewTransition>{p.title}</Link></li>)}
            {footer.links.map(({ to, label }, i) => <li key={i}><To to={to}>{label}</To></li>)}
          </ul>
        </nav>
        <div className="footer-contact">
          {footer.showContact && <ul>
            {contact.phone && <li><a href={callLink(contact.phone)}>{contact.phone}</a></li>}
            {contact.email && <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>}
            {contact.address && <li>{contact.address}</li>}
          </ul>}
          {footer.showSocial && <Social />}
        </div>
        <div className="footer-base">
          <p>© {new Date().getFullYear()} {settings.siteName}. {footer.note}</p>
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
  const { show, message, product } = site.settings.chat
  const to = whatsapp(piece ? `${product} *${piece.name}*.` : message)
  return show && to && <a className="chat" href={to} target="_blank" rel="noreferrer" aria-label="Chat with SAZAH on WhatsApp"><Mark name="WhatsApp" size={32} /></a>
}

/** Shown to visitors while the website is closed for changes. Signed-in administrators still see the site. */
function Closed() {
  const { title, text } = site.settings.maintenance
  return (
    <main className="closed">
      <title>{title}</title>
      <Logo place="logoHeader" />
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
      <Announcement />
      <Header />
      <main id="main" tabIndex={-1}><Outlet /></main>
      <Footer />
      <Chat />
      <ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname : l.key)} />
    </>
  )
}
