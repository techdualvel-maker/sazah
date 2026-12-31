import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import '@fontsource-variable/bodoni-moda/opsz.css'
import '@fontsource-variable/hanken-grotesk/wght.css'
import './demo.css'
import { loadSite, site } from '../../src/content/live.js'
import { dress } from './look.js'
import Shell from './Shell.jsx'
import Home from './Home.jsx'
import { Piece, Vault } from './Pieces.jsx'
import { About, Contact, Support } from './Words.jsx'

const router = createBrowserRouter([{
  element: <Shell />,
  children: [
    { path: '/', element: <Home /> },
    { path: '/products', element: <Vault /> },
    { path: '/products/:slug', element: <Piece /> },
    { path: '/about', element: <About /> },
    { path: '/contact', element: <Contact /> },
    { path: '/support/:slug?', element: <Support /> },
    { path: '*', element: <Navigate to="/" replace /> },
  ],
}])

await loadSite()
await dress().catch(() => {}) // without its file, a chosen font falls back to a standard one
const { favicon } = site.settings
if (favicon) document.querySelector('link[rel="icon"]').href = favicon
document.querySelectorAll('[data-static]').forEach((tag) => tag.remove())
createRoot(document.getElementById('root')).render(<StrictMode><RouterProvider router={router} /></StrictMode>)
