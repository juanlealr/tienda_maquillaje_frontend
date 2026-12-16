import { useCallback, useEffect, useState } from 'react'
import Swatch from '../components/Swatch.jsx'
import { productImages } from '../lib/images.js'

const LOW = 5 // de 1 a 5 unidades se considera poco stock

const plain = (text) => (text ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const levels = {
  todo: ['Todo', () => true],
  bajo: ['Poco stock', (v) => v.stock > 0 && v.stock <= LOW],
  agotado: ['Agotados', (v) => v.stock === 0],
}

/** Una fila por tono, con su cantidad editable */
function ShadeRow({ variant, call, onSaved }) {
  const [value, setValue] = useState(String(variant.stock))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const changed = value !== String(variant.stock)

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      onSaved(await call(`/api/admin/variants/${variant.id}/stock`, { method: 'PATCH', body: { stock: Number(value) } }))
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="py-2">
      <form onSubmit={save} className="flex items-center gap-2">
        <Swatch image={variant.imageUrl} color={variant.hexColor} className="size-8" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm">{variant.shadeName}</p>
          {variant.stock <= LOW && <p className="text-xs font-bold">{variant.stock === 0 ? 'Agotado' : 'Poco stock'}</p>}
        </div>
        <input type="number" inputMode="numeric" min="0" required value={value} onChange={(e) => setValue(e.target.value)}
          aria-label={`Unidades de ${variant.shadeName}`} className="campo w-20! px-2! py-2! text-center" />
        <button className="boton-suave w-21 px-2!" disabled={!changed || busy}>{busy ? '…' : 'Guardar'}</button>
      </form>
      {error && <p role="alert" className="mt-1 text-sm">{error}</p>}
    </li>
  )
}

export default function Inventory({ call }) {
  const [products, setProducts] = useState(null)
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')
  const [text, setText] = useState('')
  const [category, setCategory] = useState('')
  const [level, setLevel] = useState('todo')

  const load = useCallback(async () => {
    setError('')
    try {
      // El listado es paginado: se recorren todas las páginas
      const all = []
      let page = 0
      let data
      do {
        data = await call(`/api/admin/products?page=${page}&size=50`)
        all.push(...data.content)
        page++
      } while (page < data.totalPages)
      setCategories(await call('/api/categories'))
      setProducts(all.sort((a, b) => a.name.localeCompare(b.name, 'es')))
    } catch (e) {
      setError(e.message)
    }
  }, [call])

  useEffect(() => { load() }, [load])

  const update = (saved) => setProducts((list) => list.map((p) => ({
    ...p, variants: p.variants.map((v) => (v.id === saved.id ? saved : v)),
  })))

  if (error) return <div role="alert" className="text-center"><p>{error}</p><button className="boton mt-4" onClick={load}>Intentar de nuevo</button></div>
  if (!products) return <p role="status" className="py-6 text-center">Cargando inventario…</p>

  const inCategory = products.filter((p) => !category || p.category.id === Number(category))
  const found = inCategory.filter((p) => plain([p.name, p.brand, ...p.variants.map((v) => v.shadeName)].join(' ')).includes(plain(text.trim())))
  const shades = found.flatMap((p) => p.variants)
  const visible = found
    .map((p) => ({ product: p, rows: p.variants.filter(levels[level][1]) }))
    .filter((g) => g.rows.length)

  return (
    <div>
      <h2 className="sr-only">Inventario</h2>
      <input type="search" className="campo" placeholder="Buscar producto, marca o tono" aria-label="Buscar en el inventario" value={text} onChange={(e) => setText(e.target.value)} />
      <select className="campo mt-2" aria-label="Categoría" value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="">Todas las categorías</option>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label="Filtrar por existencias">
        {Object.entries(levels).map(([key, [label, test]]) => (
          <button key={key} onClick={() => setLevel(key)} aria-pressed={level === key}
            className={`min-h-14 rounded-2xl text-sm ${level === key ? 'bg-vino text-crema' : 'bg-white ring-1 ring-rosa'}`}>
            <strong className="block text-lg leading-tight">{shades.filter(test).length}</strong>{label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm" aria-live="polite">{shades.reduce((n, v) => n + v.stock, 0)} unidades en total, en {found.length} productos.</p>

      {visible.length === 0 && <p className="py-6 text-center">No hay resultados con esos filtros.</p>}
      <ul className="mt-3 space-y-3">
        {visible.map(({ product, rows }) => (
          <li key={product.id} className="rounded-2xl bg-white p-3">
            <div className="flex items-center gap-3">
              <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-nube">
                {productImages(product)[0] && <img src={productImages(product)[0]} alt="" loading="lazy" className="size-full object-cover" />}
              </div>
              <div className="min-w-0">
                <h3 className="leading-snug">{product.name}</h3>
                <p className="text-xs">{product.category.name}{!product.active && ', oculto en la tienda'}</p>
              </div>
            </div>
            <ul className="mt-2 divide-y divide-rosa/50">
              {rows.map((v) => <ShadeRow key={v.id} variant={v} call={call} onSaved={update} />)}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  )
}
