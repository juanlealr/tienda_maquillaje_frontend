import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api } from './api.js'

const KEY = 'dulce-brillo-carrito'
const CartContext = createContext(null)
export const useCart = () => useContext(CartContext)

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

const toItem = (product, variant, quantity) => ({
  variantId: variant.id,
  productId: product.id,
  name: product.name,
  shade: variant.shadeName,
  color: variant.hexColor,
  image: product.imageUrl,
  swatch: variant.imageUrl,
  price: Number(variant.price),
  stock: variant.stock,
  quantity: Math.min(quantity, variant.stock, 100),
})

export function CartProvider({ children }) {
  const [items, setItems] = useState(load)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)) } catch { /* modo privado */ }
  }, [items])

  /** Agrega sin superar el stock. Devuelve false si ya no caben más. */
  function add(product, variant, quantity) {
    const current = items.find((i) => i.variantId === variant.id)?.quantity ?? 0
    const next = Math.min(current + quantity, variant.stock, 100)
    if (next <= current) return false
    const item = toItem(product, variant, next)
    setItems((list) => list.some((i) => i.variantId === variant.id)
      ? list.map((i) => (i.variantId === variant.id ? item : i))
      : [...list, item])
    return true
  }

  const setQuantity = (variantId, quantity) =>
    setItems((list) => list.map((i) => i.variantId === variantId
      ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stock, 100)) } : i))

  const remove = (variantId) => setItems((list) => list.filter((i) => i.variantId !== variantId))

  /** Actualiza precios y stock con lo que dice el servidor */
  const refresh = useCallback(async () => {
    const ids = [...new Set(load().map((i) => i.productId))]
    const results = await Promise.all(ids.map((id) =>
      api(`/api/products/${id}`).then((p) => [id, p]).catch((e) => [id, e.status === 404 ? null : undefined])))
    const byId = new Map(results)
    setItems((list) => list.flatMap((item) => {
      const product = byId.get(item.productId)
      if (product === undefined) return [item] // sin conexión: se conserva
      const variant = product?.variants.find((v) => v.id === item.variantId)
      return variant && variant.stock > 0 ? [toItem(product, variant, item.quantity)] : []
    }))
  }, [])

  const count = items.reduce((n, i) => n + i.quantity, 0)
  const total = items.reduce((n, i) => n + i.price * i.quantity, 0)

  return (
    <CartContext.Provider value={{ items, count, total, open, setOpen, add, setQuantity, remove, refresh }}>
      {children}
    </CartContext.Provider>
  )
}
