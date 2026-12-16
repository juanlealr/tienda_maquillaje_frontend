import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useApi } from '../lib/useApi.js'
import { useCart } from '../lib/cart.jsx'
import { money } from '../lib/format.js'
import Stepper from '../components/Stepper.jsx'
import Status from '../components/Status.jsx'
import Swatch from '../components/Swatch.jsx'
import Carousel from '../components/Carousel.jsx'
import { productImages } from '../lib/images.js'

export default function ProductPage() {
  const { id } = useParams()
  const request = useApi(`/api/products/${id}`)
  const { items, add, setOpen } = useCart()
  const [variantId, setVariantId] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  useEffect(() => { setVariantId(null); setQuantity(1); setAdded(false) }, [id])

  const product = request.data
  if (!product) return <Status {...request} />

  const variant = product.variants.find((v) => v.id === variantId)
    ?? product.variants.find((v) => v.stock > 0) ?? product.variants[0]
  if (!variant) return <p className="py-10 text-center">Este producto no está disponible.</p>

  const inCart = items.find((i) => i.variantId === variant.id)?.quantity ?? 0
  const available = Math.max(0, Math.min(variant.stock, 100) - inCart)
  const amount = Math.min(quantity, Math.max(available, 1))

  return (
    <div className="pt-4 md:grid md:grid-cols-2 md:gap-10 md:pt-8">
      <div className="min-w-0">
        <Carousel key={product.id} images={productImages(product)} alt={product.name} />
      </div>

      <div className="pt-4 md:pt-0">
        <Link to={`/catalogo?categoria=${product.category.slug}`} className="inline-block py-1 text-sm underline">{product.category.name}</Link>
        <h1 className="mt-1 text-3xl leading-tight">{product.name}</h1>
        {product.brand && <p className="text-vino/70">{product.brand}</p>}
        <p className="mt-2 text-2xl font-bold">{money(variant.price)}</p>

        <fieldset className="mt-4">
          <legend className="mb-2">Tono: <strong>{variant.shadeName}</strong></legend>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => {
              const active = v.id === variant.id
              const out = v.stock === 0
              return (
                <button key={v.id} type="button" disabled={out} aria-pressed={active}
                  aria-label={out ? `${v.shadeName}, agotado` : v.shadeName}
                  onClick={() => { setVariantId(v.id); setQuantity(1); setAdded(false) }}
                  className={v.hexColor || v.imageUrl
                    ? `relative size-14 rounded-full border-2 p-1 ${active ? 'border-vino' : 'border-transparent'} disabled:opacity-35`
                    : `min-h-11 rounded-full px-4 text-sm ${active ? 'bg-vino text-crema' : 'bg-white ring-1 ring-rosa'} disabled:opacity-35`}>
                  {v.hexColor || v.imageUrl ? <Swatch image={v.imageUrl} color={v.hexColor} className="size-full" /> : v.shadeName}
                  {out && (v.hexColor || v.imageUrl) && <span className="absolute top-1/2 left-1.5 h-0.5 w-11 -rotate-45 bg-vino" />}
                </button>
              )
            })}
          </div>
        </fieldset>

        <p className="mt-3 text-sm" aria-live="polite">
          {variant.stock === 0 ? 'Agotado por ahora.'
            : available === 0 ? 'Ya tienes en el carrito todas las unidades disponibles.'
            : variant.stock <= 5 ? `Quedan ${variant.stock} unidades.` : 'Disponible.'}
        </p>
        {product.description && <p className="mt-4 max-w-prose leading-relaxed">{product.description}</p>}

        {/* En celular queda fijo sobre la barra inferior */}
        <div className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-10 -mx-4 mt-6 bg-crema/95 px-4 py-3 md:static md:mx-0 md:px-0">
          <div className="flex items-center gap-3">
            <Stepper value={amount} max={available} onChange={setQuantity} />
            <button className="boton flex-1" disabled={available === 0}
              onClick={() => { if (add(product, variant, amount)) { setAdded(true); setQuantity(1) } }}>
              Agregar al carrito
            </button>
          </div>
          {added && (
            <p role="status" className="mt-2 text-center text-sm">
              Agregado al carrito. <button className="font-bold underline" onClick={() => setOpen(true)}>Ver carrito</button>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
