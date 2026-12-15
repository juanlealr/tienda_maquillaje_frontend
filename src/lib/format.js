const pesos = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })
export const money = (value) => pesos.format(value)

/** "$ 28.000" o "Desde $ 25.000" si los tonos tienen precios distintos */
export function priceLabel(product) {
  const prices = product.variants.map((v) => Number(v.price))
  if (!prices.length) return money(product.basePrice)
  const min = Math.min(...prices)
  return min === Math.max(...prices) ? money(min) : `Desde ${money(min)}`
}
