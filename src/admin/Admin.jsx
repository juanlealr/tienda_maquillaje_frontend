import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../lib/api.js'
import Login from './Login.jsx'
import Products from './Products.jsx'
import Inventory from './Inventory.jsx'
import Categories from './Categories.jsx'
import Account from './Account.jsx'

const KEY = 'dulce-brillo-token'
const tabs = { productos: 'Productos', inventario: 'Inventario', categorias: 'Categorías', cuenta: 'Cuenta' }

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem(KEY))
  const [tab, setTab] = useState('productos')
  const [notice, setNotice] = useState('')

  const logout = useCallback((message = '') => {
    sessionStorage.removeItem(KEY)
    setToken(null)
    setNotice(message)
  }, [])

  /** Llamada autenticada; si el token venció, vuelve al inicio de sesión */
  const call = useCallback(async (path, options) => {
    try {
      return await api(path, { ...options, token })
    } catch (e) {
      if (e.status === 401 && path !== '/api/admin/password') logout('Tu sesión venció. Ingresa de nuevo.')
      throw e
    }
  }, [token, logout])

  if (!token) {
    return <Login notice={notice} onLogin={(t) => { sessionStorage.setItem(KEY, t); setToken(t) }} />
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16">
      <header className="flex items-center justify-between py-4">
        <h1 className="text-2xl">Panel</h1>
        <div className="flex items-center gap-2">
          <Link to="/" className="p-2 text-sm underline">Ver tienda</Link>
          <button className="boton-suave" onClick={() => logout()}>Salir</button>
        </div>
      </header>
      <nav className="mb-5 grid grid-cols-4 gap-1 rounded-full bg-nube p-1">
        {Object.entries(tabs).map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} aria-pressed={tab === key}
            className={`min-h-11 rounded-full text-xs font-medium sm:text-sm ${tab === key ? 'bg-vino text-crema' : ''}`}>{label}</button>
        ))}
      </nav>
      {tab === 'productos' && <Products call={call} />}
      {tab === 'inventario' && <Inventory call={call} />}
      {tab === 'categorias' && <Categories call={call} />}
      {tab === 'cuenta' && <Account call={call} />}
    </div>
  )
}
