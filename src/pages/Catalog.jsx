import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useApi } from '../lib/useApi.js'
import ProductGrid from '../components/ProductGrid.jsx'
import Status from '../components/Status.jsx'
import { SearchIcon } from '../components/Icons.jsx'

export default function Catalog() {
  const [params, setParams] = useSearchParams()
  const category = params.get('categoria') || ''
  const q = params.get('q') || ''
  const page = Number(params.get('pagina')) || 0
  const [text, setText] = useState(q)
  const input = useRef(null)

  const categories = useApi('/api/categories')
  const products = useApi(`/api/products?${new URLSearchParams({ category, q, page, size: 12 })}`)

  function update(changes) {
    const next = { categoria: category, q, ...changes }
    setParams(Object.fromEntries(Object.entries(next).filter(([, v]) => v)), { replace: true })
  }

  // Espera a que la persona deje de escribir antes de buscar
  useEffect(() => {
    if (text === q) return
    const timer = setTimeout(() => update({ q: text }), 350)
    return () => clearTimeout(timer)
  }, [text])

  useEffect(() => { if (params.get('buscar')) input.current.focus() }, [params])

  const chip = (active) => `min-h-11 shrink-0 rounded-full px-5 text-sm font-medium ${active ? 'bg-vino text-crema' : 'bg-white ring-1 ring-rosa'}`
  const data = products.data

  return (
    <div className="pt-6">
      <h1 className="text-3xl">Catálogo</h1>
      <label className="relative mt-4 block">
        <span className="sr-only">Buscar por nombre o marca</span>
        <SearchIcon className="absolute top-3.5 left-4 size-5" />
        <input ref={input} type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Buscar por nombre o marca" className="campo pl-11" />
      </label>

      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 py-1" role="group" aria-label="Filtrar por categoría">
        <button className={chip(!category)} aria-pressed={!category} onClick={() => update({ categoria: '' })}>Todo</button>
        {categories.data?.map((c) => (
          <button key={c.id} className={chip(category === c.slug)} aria-pressed={category === c.slug} onClick={() => update({ categoria: c.slug })}>{c.name}</button>
        ))}
      </div>

      <div className="mt-5">
        {!data ? <Status {...products} />
          : data.content.length ? <ProductGrid products={data.content} />
          : <div className="py-10 text-center">
              <p>No encontramos productos con esa búsqueda.</p>
              <button className="boton mt-4" onClick={() => { setText(''); setParams({}) }}>Ver todo el catálogo</button>
            </div>}
      </div>

      {data?.totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <button className="boton-suave" disabled={page === 0} onClick={() => { update({ pagina: page - 1 || '' }); scrollTo(0, 0) }}>Anterior</button>
          <span className="text-sm">{page + 1} de {data.totalPages}</span>
          <button className="boton-suave" disabled={page + 1 >= data.totalPages} onClick={() => { update({ pagina: page + 1 }); scrollTo(0, 0) }}>Siguiente</button>
        </div>
      )}
    </div>
  )
}
