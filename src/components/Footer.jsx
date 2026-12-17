import { Link } from 'react-router'
import { brand, contact, nav } from '../content/site.js'
import Logo from './Logo.jsx'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Logo />
        </div>
        <nav aria-label="Footer">
          <h2>Explore</h2>
          <ul>{nav.map(({ to, label }) => <li key={to}><Link to={to} viewTransition>{label}</Link></li>)}</ul>
        </nav>
        <div>
          <h2>Contact</h2>
          <dl>
            <div><dt>Email</dt><dd>{contact.email ? <a href={`mailto:${contact.email}`}>{contact.email}</a> : null}</dd></div>
            <div><dt>Phone</dt><dd>{contact.phone ? <a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}>{contact.phone}</a> : null}</dd></div>
            <div><dt>Address</dt><dd>{contact.address}</dd></div>
          </dl>
        </div>
        <div>
          <h2>Follow</h2>
          <dl>
            {contact.social.map(({ label, url }) => (
              <div key={label}><dt>{label}</dt><dd>{url ? <a href={url} target="_blank" rel="noreferrer">Open</a> : null}</dd></div>
            ))}
          </dl>
        </div>
      </div>
      <div className="footer-base"><div className="wrap">© {new Date().getFullYear()} {brand.name}. All rights reserved.</div></div>
    </footer>
  )
}
