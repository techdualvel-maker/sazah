import { useCallback, useEffect, useRef, useState } from 'react'
import { NavLink, Route, Routes, useLocation } from 'react-router'
import Logo from '../components/Logo.jsx'
import { api, onSignedOut } from './api.js'
import { Login, Setup } from './Auth.jsx'
import Dashboard from './Dashboard.jsx'
import { ProductEditor, ProductList } from './Products.jsx'
import Categories from './Categories.jsx'
import Content from './Content.jsx'
import { PageEditor, PageList } from './Pages.jsx'
import Messages from './Messages.jsx'
import Account from './Account.jsx'
import { LeaveGuard } from './parts.jsx'
import './admin.css'

const links = [
  ['/admin', 'Dashboard'],
  ['/admin/products', 'Products'],
  ['/admin/categories', 'Categories'],
  ['/admin/content', 'Site content'],
  ['/admin/pages', 'Support pages'],
  ['/admin/messages', 'Messages'],
  ['/admin/account', 'Team & password'],
]

/** The /admin screens. React Router loads this file only when someone opens /admin. */
export function Component() {
  const [session, setSession] = useState(null)
  const [expired, setExpired] = useState(false)
  const [error, setError] = useState(null)

  const check = useCallback(() => api('GET', 'session').then((s) => { setSession(s); setError(null) }, setError), [])
  useEffect(() => {
    onSignedOut(() => setExpired(true))
    check()
  }, [check])
  const signedIn = (next) => { setSession(next); setExpired(false) }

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
      <Shell user={session.user} onSession={setSession} />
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
  return <dialog className="admin a-dialog" ref={dialog} aria-label="Sign in again" onCancel={(e) => e.preventDefault()}><Login again onDone={onDone} /></dialog>
}

function Shell({ user, onSession }) {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState(0)
  const main = useRef(null)
  const last = useRef(pathname)

  useEffect(() => {
    if (last.current !== pathname) {
      last.current = pathname
      setOpen(false)
      scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
    }
    api('GET', 'overview').then((o) => setUnread(o.newMessages), () => {})
  }, [pathname])

  return (
    <div className="admin a-shell">
      <a className="skip" href="#admin-main">Skip to content</a>
      <div className="a-side">
        <div className="a-brand">
          <Logo />
          <button type="button" className="a-menu" aria-expanded={open} aria-controls="admin-nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
        </div>
        <div className={`a-nav${open ? ' is-open' : ''}`} id="admin-nav">
          <nav aria-label="Admin">
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/admin'}>
                {label}{label === 'Messages' && unread > 0 && <span className="a-count" aria-label={`${unread} new`}>{unread}</span>}
              </NavLink>
            ))}
          </nav>
          <div className="a-user">
            <p>{user.name}</p>
            <a className="a-link" href="/" target="_blank" rel="noreferrer">View website</a>
            <button type="button" className="a-link" onClick={() => api('POST', 'logout').then(onSession, () => {})}>Sign out</button>
          </div>
        </div>
      </div>
      <main id="admin-main" ref={main} tabIndex={-1}>
        <Routes>
          <Route path="products" element={<ProductList />} />
          <Route path="products/:id" element={<ProductEditor />} />
          <Route path="categories" element={<Categories />} />
          <Route path="content/:section?" element={<Content />} />
          <Route path="pages" element={<PageList />} />
          <Route path="pages/:id" element={<PageEditor />} />
          <Route path="messages" element={<Messages onRead={() => setUnread((n) => Math.max(0, n - 1))} />} />
          <Route path="account" element={<Account user={user} />} />
          <Route path="*" element={<Dashboard user={user} />} />
        </Routes>
      </main>
      <LeaveGuard />
    </div>
  )
}
