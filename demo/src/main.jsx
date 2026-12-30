import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import '@fontsource/marcellus/latin-400.css'
import '@fontsource-variable/figtree/wght.css'
import './demo.css'
import { loadSite } from '../../src/content/live.js'
import Layout from './Layout.jsx'
import Home from './Home.jsx'
import About from './About.jsx'
import Products from './Products.jsx'
import { Contact, Support } from './Help.jsx'

const router = createBrowserRouter([{
  element: <Layout />,
  children: [
    { path: '/', element: <Home /> },
    { path: '/about', element: <About /> },
    { path: '/products', element: <Products /> },
    { path: '/contact', element: <Contact /> },
    { path: '/support/:slug?', element: <Support /> },
    { path: '*', element: <Navigate to="/" replace /> },
  ],
}], { basename: '/demo' })

// Same wording and products as the live site. The demo only reads them.
await loadSite()
document.querySelectorAll('[data-static]').forEach((tag) => tag.remove())
createRoot(document.getElementById('root')).render(<StrictMode><RouterProvider router={router} /></StrictMode>)
