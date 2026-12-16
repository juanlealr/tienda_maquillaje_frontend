import { Link } from 'react-router'
import { priceLabel } from '../lib/format.js'
import { productImages } from '../lib/images.js'
import Swatch from './Swatch.jsx'

export default function ProductCard({ product }) {
  const soldOut = product.variants.every((v) => v.stock === 0)
  const colors = product.variants.filter((v) => v.hexColor || v.imageUrl)
  const image = productImages(product)[0]
  return (
    <Link to={`/producto/${product.id}`} className="block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-2xl bg-nube">
        {image
          ? <img src={image} alt="" loading="lazy" className="size-full object-cover" />
          : <span className="grid size-full place-items-center font-script text-2xl">Dulce Brillo</span>}
        {soldOut && <span className="absolute inset-x-3 bottom-3 rounded-full bg-crema py-1 text-center text-sm font-medium">Agotado</span>}
      </div>
      <h3 className="mt-2 leading-snug">{product.name}</h3>
      {product.brand && <p className="text-sm text-vino/70">{product.brand}</p>}
      <p className="font-bold">{priceLabel(product)}</p>
      {colors.length > 0 && (
        <div className="mt-1 flex items-center gap-1" aria-label={`${colors.length} tonos`}>
          {colors.slice(0, 5).map((v) => <Swatch key={v.id} image={v.imageUrl} color={v.hexColor} className="size-5" />)}
          {colors.length > 5 && <span className="text-xs">+{colors.length - 5}</span>}
        </div>
      )}
    </Link>
  )
}
