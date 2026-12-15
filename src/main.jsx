import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router'
import '@fontsource/playfair-display/500.css'
import '@fontsource/playfair-display/700.css'
import '@fontsource/dancing-script/500.css'
import '@fontsource-variable/roboto'
import './index.css'
import { CartProvider } from './lib/cart.jsx'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Catalog from './pages/Catalog.jsx'
import ProductPage from './pages/ProductPage.jsx'

// El panel se descarga solo cuando alguien entra a /admin
const Admin = lazy(() => import('./admin/Admin.jsx'))

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <CartProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="catalogo" element={<Catalog />} />
            <Route path="producto/:id" element={<ProductPage />} />
            <Route path="*" element={<Home />} />
          </Route>
          <Route path="admin" element={<Suspense fallback={<p className="p-6">Cargando…</p>}><Admin /></Suspense>} />
        </Routes>
      </CartProvider>
    </BrowserRouter>
  </StrictMode>,
)
