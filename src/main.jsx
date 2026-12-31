import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import '@fontsource-variable/ibarra-real-nova/wght.css'
import '@fontsource-variable/hanken-grotesk/wght.css'
import './styles/base.css'
import './styles/layout.css'
import './styles/home.css'
import './styles/about.css'
import './styles/products.css'
import './styles/support.css'
import Layout from './components/Layout.jsx'
import { loadSite } from './content/live.js'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Products from './pages/Products.jsx'
import Contact from './pages/Contact.jsx'
import Support from './pages/Support.jsx'

const Blank = () => null
const inAdmin = /^\/admin(\/|$)/.test(location.pathname)

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/about', element: <About /> },
      { path: '/products', element: <Products /> },
      { path: '/contact', element: <Contact /> },
      { path: '/support/:slug?', element: <Support /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
  // Loaded only when someone opens /admin, so visitors never download it.
  { path: '/admin/*', lazy: () => import('./admin/index.jsx'), HydrateFallback: Blank },
], { basename: inAdmin ? '/' : '/first-design' }) // this design is kept at /first-design; the admin serves both

if (inAdmin) document.querySelector('meta[name="theme-color"]').content = '#061512'
else await loadSite()
document.querySelectorAll('[data-static]').forEach((tag) => tag.remove())

createRoot(document.getElementById('root')).render(
  <StrictMode><RouterProvider router={router} /></StrictMode>,
)
