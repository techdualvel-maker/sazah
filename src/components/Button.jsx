import { Link } from 'react-router'
import Icon from './Icon.jsx'

export function ButtonLink({ to, children }) {
  return <Link className="button" to={to} viewTransition>{children}</Link>
}

export function TextLink({ to, children }) {
  return <Link className="text-link" to={to} viewTransition><span>{children}</span><Icon name="arrow" size={20} /></Link>
}
