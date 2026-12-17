import { Outlet, ScrollRestoration } from 'react-router'
import { patternSrc, silkSrc } from '../content/assets.js'
import Header from './Header.jsx'
import Footer from './Footer.jsx'

const overrides = {
  ...(silkSrc && { '--silk-page': `url("${silkSrc}")`, '--silk-page-tall': `url("${silkSrc}")` }),
  ...(patternSrc && { '--pattern': `url("${patternSrc}")` }),
}

export default function Layout() {
  return (
    <div className="site" style={overrides}>
      <a className="skip" href="#main">Skip to content</a>
      <div className="backdrop" aria-hidden="true" />
      <Header />
      <main id="main" tabIndex={-1}><Outlet /></main>
      <Footer />
      <ScrollRestoration />
    </div>
  )
}
