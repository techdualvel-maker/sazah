import { Link } from 'react-router'
import Icon from './Icon.jsx'

/** Main action. `quiet` is the outlined partner that sits beside a solid one. */
export function ButtonLink({ to, quiet, children }) {
  return <Link className={`button${quiet ? ' is-outline' : ''}`} to={to} viewTransition>{children}</Link>
}

export function TextLink({ to, children }) {
  return <Link className="text-link" to={to} viewTransition><span>{children}</span><Icon name="arrow" size={20} /></Link>
}
