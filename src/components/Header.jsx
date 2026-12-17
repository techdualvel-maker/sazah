import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { site } from '../content/live.js'
import Icon from './Icon.jsx'
import Logo from './Logo.jsx'
import Ornament from './Ornament.jsx'

export default function Header() {
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const menu = useRef(null)
  // The hero already carries the logo at full size, so the header waits its turn.
  const quiet = pathname === '/' && !scrolled

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > window.innerHeight * (pathname === '/' ? 0.35 : 0.03))
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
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
    <header className={`header${scrolled ? ' is-scrolled' : ''}`}>
      <Link className={`header-logo${quiet ? ' is-quiet' : ''}`} to="/" viewTransition aria-label="SAZAH home"><Logo /></Link>
      <nav className="header-nav" aria-label="Main">{links}</nav>
      <button className="menu-button" type="button" aria-haspopup="dialog" onClick={() => menu.current.showModal()}>Menu</button>
      <dialog className="menu" ref={menu} aria-label="Menu">
        <button className="menu-close" type="button" aria-label="Close menu" onClick={() => menu.current.close()}><Icon name="close" /></button>
        <nav aria-label="Menu">{links}</nav>
        <Ornament />
      </dialog>
    </header>
  )
}
