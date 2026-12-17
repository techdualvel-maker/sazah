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
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Products from './pages/Products.jsx'

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/about', element: <About /> },
      { path: '/products', element: <Products /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

document.querySelectorAll('[data-static]').forEach((tag) => tag.remove())

createRoot(document.getElementById('root')).render(
  <StrictMode><RouterProvider router={router} /></StrictMode>,
)
