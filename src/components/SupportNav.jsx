import { NavLink } from 'react-router'
import { site } from '../content/live.js'

export default function SupportNav() {
  return (
    <nav className="support-nav" aria-label="Support">
      <NavLink to="/contact" viewTransition>Contact</NavLink>
      {site.support.map((p) => <NavLink key={p.slug} to={`/support/${p.slug}`} viewTransition>{p.title}</NavLink>)}
    </nav>
  )
}
