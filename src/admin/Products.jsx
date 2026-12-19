import { useCallback, useEffect, useState } from 'react'
import { priceLabel } from '../lib/format.js'
import ProductForm from './ProductForm.jsx'

export default function Products({ call }) {
  const [page, setPage] = useState(0)
  const [data, setData] = useState(null)
  const [categories, setCategories] = useState([])
  const [editing, setEditing] = useState(null) // null = lista, {} = nuevo
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    try {
      const [products, cats] = await Promise.all([call(`/api/admin/products?page=${page}`), call('/api/categories')])
      setData(products)
      setCategories(cats)
    } catch (e) {
      setMessage(e.message)
    }
  }, [call, page])

  useEffect(() => { load() }, [load])

  if (editing) {
    return (
      <ProductForm call={call} product={editing} categories={categories}
        onClose={(text) => { setEditing(null); setMessage(text || ''); load() }} />
    )
  }

  return (
    <div>
      <button className="boton w-full" onClick={() => { setMessage(''); setEditing({}) }}>Nuevo producto</button>
      {message && <p role="status" className="mt-3 rounded-xl bg-nube p-3 text-sm">{message}</p>}
      {!data && !message && <p className="py-6 text-center">Cargando…</p>}
      {data?.content.length === 0 && <p className="py-6 text-center">Aún no hay productos. Crea el primero.</p>}
      <ul className="mt-4 space-y-3">
        {data?.content.map((p) => {
          const stock = p.variants.reduce((n, v) => n + v.stock, 0)
          return (
            <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-white p-3">
              <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-nube">
                {p.imageUrl && <img src={p.imageUrl} alt="" className="size-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{p.name}</p>
                <p className="text-sm text-vino/75">{priceLabel(p)}, {stock} en inventario{!p.active && ', oculto'}</p>
              </div>
              <button className="boton-suave" onClick={() => { setMessage(''); setEditing(p) }}>Editar</button>
            </li>
          )
        })}
      </ul>
      {data?.totalPages > 1 && (
        <div className="mt-5 flex justify-center gap-3">
          <button className="boton-suave" disabled={page === 0} onClick={() => setPage(page - 1)}>Anterior</button>
          <button className="boton-suave" disabled={page + 1 >= data.totalPages} onClick={() => setPage(page + 1)}>Siguiente</button>
        </div>
      )}
    </div>
  )
}
