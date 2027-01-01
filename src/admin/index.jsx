import { useCallback, useEffect, useRef, useState } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router'
import { Boxes, ExternalLink, FileText, Images, Inbox, LayoutDashboard, LogOut, Palette, PanelTop, Search, Settings as Gear, ShoppingBag, SquarePen, Star, Waypoints } from 'lucide-react'
import { Logo } from './brand.jsx'
import { ADMIN_FLAG } from '../content/sources.js'
import { api, onSignedOut } from './api.js'
import { Login, Setup } from './Auth.jsx'
import Dashboard from './Dashboard.jsx'
import Leads from './Leads.jsx'
import Sources from './Sources.jsx'
import Forms from './Forms.jsx'
import { PageEditor, PageList, SupportEditor } from './Pages.jsx'
import { ProductEditor, ProductList } from './Products.jsx'
import { InventoryItem, InventoryList } from './Inventory.jsx'
import Media from './Media.jsx'
import Reviews from './Reviews.jsx'
import Seo from './Seo.jsx'
import HeaderFooter from './HeaderFooter.jsx'
import Settings from './Settings.jsx'
import Design from './Design.jsx'
import { ContentProvider, LeaveGuard } from './parts.jsx'
import '@fontsource-variable/bodoni-moda/opsz.css'
import './admin.css'

const links = [
  ['/admin', 'Dashboard', LayoutDashboard],
  ['/admin/leads', 'Leads', Inbox],
  ['/admin/sources', 'Lead Sources', Waypoints],
  ['/admin/forms', 'Forms', SquarePen],
  ['/admin/pages', 'Pages', FileText],
  ['/admin/design', 'Design', Palette],
  ['/admin/products', 'Product Management', ShoppingBag],
  ['/admin/inventory', 'Inventory & Listings', Boxes],
  ['/admin/media', 'Media', Images],
  ['/admin/reviews', 'Google Reviews', Star],
  ['/admin/seo', 'SEO', Search],
  ['/admin/header-footer', 'Header & Footer', PanelTop],
  ['/admin/settings', 'Settings', Gear],
]

/** Marks this browser as an administrator's, so its own visits are left out of the figures. */
function mark(session) {
  try {
    if (session.user) localStorage.setItem(ADMIN_FLAG, '1')
    else localStorage.removeItem(ADMIN_FLAG)
  } catch { /* storage is off; the visits are simply counted */ }
  return session
}

/** The /admin screens. React Router loads this file only when someone opens /admin. */
export function Component() {
  const [session, setSession] = useState(null)
  const [expired, setExpired] = useState(false)
  const [error, setError] = useState(null)

  const check = useCallback(() => api('GET', 'session').then((s) => { setSession(mark(s)); setError(null) }, setError), [])
  useEffect(() => {
    onSignedOut(() => setExpired(true))
    check()
  }, [check])
  const signedIn = (next) => { setSession(mark(next)); setExpired(false) }

  if (!session) {
    return (
      <Gate>
        <div className="a-auth">
          <Logo />
          {error ? <><p className="a-alert" role="alert">{error.message}</p><button type="button" className="button" onClick={check}>Try again</button></> : <p role="status">Loading…</p>}
        </div>
      </Gate>
    )
  }
  if (session.needsSetup) return <Gate><Setup onDone={signedIn} /></Gate>
  if (!session.user) return <Gate><Login onDone={signedIn} /></Gate>
  return (
    <>
      <Shell user={session.user} onSession={(next) => setSession(mark(next))} />
      {expired && <SignInAgain onDone={signedIn} />}
    </>
  )
}

function Gate({ children }) {
  return (
    <div className="admin a-gate">
      <title>Sign in | SAZAH admin</title>
      <main>{children}<a className="a-link" href="/">Back to the website</a></main>
    </div>
  )
}

/** Keeps the screen, and any unsaved typing, in place behind the sign-in box. */
function SignInAgain({ onDone }) {
  const dialog = useRef(null)
  useEffect(() => { if (!dialog.current.open) dialog.current.showModal() }, [])
  return <dialog className="admin a-dialog" ref={dialog} aria-label="Sign in again" onCancel={(e) => e.preventDefault()}><div className="a-dialog-body"><Login again onDone={onDone} /></div></dialog>
}

function Shell({ user, onSession }) {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState(0)
  const main = useRef(null)
  const last = useRef(pathname)
  const here = links.findLast(([to]) => pathname === to || pathname.startsWith(`${to}/`)) ?? links[0]

  useEffect(() => {
    if (last.current !== pathname) {
      last.current = pathname
      setOpen(false)
      scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
    }
    api('GET', 'overview').then((o) => setUnread(o.newLeads), () => {})
  }, [pathname])

  return (
    <div className="admin a-shell">
      <a className="skip" href="#admin-main">Skip to content</a>
      <div className="a-side">
        <div className="a-brand">
          <a href="/admin" aria-label="SAZAH admin home"><Logo /></a>
          <button type="button" className="a-menu" aria-expanded={open} aria-controls="admin-nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
        </div>
        <div className={`a-nav${open ? ' is-open' : ''}`} id="admin-nav">
          <nav aria-label="Admin">
            {links.map(([to, label, Icon]) => (
              <NavLink key={to} to={to} end={to === '/admin'}>
                <Icon size={20} strokeWidth={1.75} aria-hidden="true" />{label}
                {label === 'Leads' && unread > 0 && <span className="a-count" aria-label={`${unread} new`}>{unread}</span>}
              </NavLink>
            ))}
          </nav>
          <div>
            <div className="a-status" role="status">
              <p>Live</p>
              <small>Connected to the website’s database. Changes go live when you save.</small>
              <small>Signed in as {user.name}</small>
            </div>
            <div className="a-user">
              <button type="button" onClick={() => api('POST', 'logout').then(onSession, () => {})}><LogOut size={18} aria-hidden="true" />Sign out</button>
            </div>
          </div>
        </div>
      </div>
      <div className="a-page">
        <div className="a-top"><p>{here[1]}</p><a className="button is-outline is-small" href="/" target="_blank" rel="noreferrer">View website<ExternalLink size={16} aria-hidden="true" /></a></div>
        <main id="admin-main" ref={main} tabIndex={-1}>
          <ContentProvider>
            <Routes>
              <Route path="leads" element={<Leads onSeen={() => setUnread((n) => Math.max(0, n - 1))} />} />
              <Route path="sources" element={<Sources />} />
              <Route path="forms" element={<Forms />} />
              <Route path="pages" element={<PageList />} />
              <Route path="pages/support/:id" element={<SupportEditor />} />
              <Route path="pages/:page" element={<PageEditor />} />
              <Route path="products" element={<ProductList />} />
              <Route path="products/:id" element={<ProductEditor />} />
              <Route path="inventory" element={<InventoryList user={user} />} />
              <Route path="inventory/:id" element={<InventoryItem user={user} />} />
              <Route path="design" element={<Design />} />
              <Route path="media" element={<Media />} />
              <Route path="reviews" element={<Reviews />} />
              <Route path="seo" element={<Seo />} />
              <Route path="header-footer" element={<HeaderFooter />} />
              <Route path="settings" element={<Settings user={user} />} />
              <Route path="categories" element={<Navigate to="/admin/products?tab=categories" replace />} />
              <Route path="account" element={<Navigate to="/admin/settings" replace />} />
              <Route path="*" element={<Dashboard />} />
            </Routes>
          </ContentProvider>
        </main>
      </div>
      <LeaveGuard />
    </div>
  )
}
