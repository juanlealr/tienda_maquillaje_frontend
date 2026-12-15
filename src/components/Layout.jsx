import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useCart } from '../lib/cart.jsx'
import CartDrawer from './CartDrawer.jsx'
import { BagIcon, GridIcon, HomeIcon, SearchIcon } from './Icons.jsx'

const INSTAGRAM = import.meta.env.VITE_INSTAGRAM_URL

export default function Layout() {
  const { count, setOpen } = useCart()
  const { pathname } = useLocation()
  useEffect(() => window.scrollTo(0, 0), [pathname])

  const badge = count > 0 && (
    <span className="absolute -top-1.5 -right-2 grid h-5 min-w-5 place-items-center rounded-full bg-vino px-1 text-[11px] font-bold text-crema">{count}</span>
  )
  const tab = ({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs ${isActive ? 'font-bold' : 'text-vino/70'}`

  return (
    <div className="min-h-dvh pb-20 md:pb-0">
      <header className="sticky top-0 z-20 border-b border-rosa/50 bg-crema/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2" aria-label="Dulce Brillo, inicio">
            <img src="/nombre.webp" alt="" className="h-13" />
          </Link>
          <nav className="flex items-center gap-1">
            <Link to="/" className="hidden px-4 py-2 md:block">Inicio</Link>
            <Link to="/catalogo" className="hidden px-4 py-2 md:block">Catálogo</Link>
            <Link to="/catalogo?buscar=1" className="grid size-11 place-items-center" aria-label="Buscar productos"><SearchIcon /></Link>
            <button onClick={() => setOpen(true)} className="relative hidden size-11 place-items-center md:grid" aria-label={`Abrir carrito, ${count} productos`}>
              <span className="relative"><BagIcon />{badge}</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4"><Outlet /></main>

      <footer className="mt-16 bg-nube px-4 py-10 text-center">
        <p className="font-script text-3xl">Dulce Brillo</p>
        <p className="mt-1 text-sm">Envíos rápidos. Pide por WhatsApp o DM.</p>
        {INSTAGRAM && <a href={INSTAGRAM} className="mt-3 inline-block p-2 text-sm underline">Síguenos en Instagram</a>}
      </footer>

      {/* Barra inferior: al alcance del pulgar */}
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 border-t border-rosa bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        <NavLink to="/" end className={tab}><HomeIcon />Inicio</NavLink>
        <NavLink to="/catalogo" className={tab}><GridIcon />Catálogo</NavLink>
        <button onClick={() => setOpen(true)} className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs text-vino/70">
          <span className="relative"><BagIcon />{badge}</span>Carrito
        </button>
      </nav>
      <CartDrawer />
    </div>
  )
}
