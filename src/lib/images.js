/** Fotos del producto (nunca las de los tonos). */
export function productImages(product) {
  if (product.images?.length) return product.images
  return product.imageUrl ? [product.imageUrl] : []
}
