import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import './styles.css'
import { loadSite, site } from '../../src/content/live.js'
import Shell from './Shell.jsx'
import Home from './pages/Home.jsx'
import Collection from './pages/Collection.jsx'
import Piece from './pages/Piece.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Support from './pages/Support.jsx'

// The previous design, kept at /demo. Same addresses as the live design, so links saved in the admin work in both.
const router = createBrowserRouter([
  {
    element: <Shell />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/products', element: <Collection /> },
      { path: '/products/:slug', element: <Piece /> },
      { path: '/about', element: <About /> },
      { path: '/contact', element: <Contact /> },
      { path: '/support/:slug?', element: <Support /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
], { basename: '/demo' })

await loadSite()
const { favicon } = site.settings
if (favicon) document.querySelector('link[rel="icon"]').href = favicon
document.querySelectorAll('[data-static]').forEach((tag) => tag.remove())

createRoot(document.getElementById('root')).render(
  <StrictMode><RouterProvider router={router} /></StrictMode>,
)
