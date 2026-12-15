import { Link } from 'react-router'
import { useApi } from '../lib/useApi.js'
import ProductGrid from '../components/ProductGrid.jsx'
import Status from '../components/Status.jsx'
import { Sparkle } from '../components/Icons.jsx'

const steps = [
  ['Elige', 'Mira los tonos y agrega lo que te guste al carrito.'],
  ['Envía', 'Toca «Pedir por WhatsApp». El mensaje sale ya escrito.'],
  ['Recibe', 'Confirmamos pago y envío contigo por el chat.'],
]

export default function Home() {
  const featured = useApi('/api/products/featured')
  const categories = useApi('/api/categories')

  return (
    <>
      <section className="relative py-6 text-center md:grid md:grid-cols-2 md:items-center md:py-12 md:text-left">
        <div className="relative mx-auto w-[min(72vw,26rem)]">
          <img src="/logo.webp" alt="Dulce Brillo Makeup" width="720" height="720" className="relative w-full [mask-image:radial-gradient(closest-side,#000_84%,transparent)]" />
          <Sparkle className="top-2 left-0 size-6" />
          <Sparkle className="top-1/3 -right-3 size-4" />
          <Sparkle className="right-6 bottom-0 size-7" />
        </div>
        <div className="relative mt-4">
          <h1 className="text-3xl leading-tight md:text-5xl">Tu nuevo espacio favorito de maquillaje</h1>
          <p className="mt-3">Envíos rápidos y atención por WhatsApp.</p>
          <Link to="/catalogo" className="boton mt-5">Ver catálogo</Link>
        </div>
      </section>

      {categories.data && (
        <nav aria-label="Categorías" className="-mx-4 mt-2 flex gap-4 overflow-x-auto px-4 pb-2 md:justify-center">
          {categories.data.map((c) => (
            <Link key={c.id} to={`/catalogo?categoria=${c.slug}`} className="shrink-0 text-center">
              <span className="acuarela grid size-20 place-items-center font-script text-3xl" aria-hidden="true">{c.name[0]}</span>
              <span className="text-sm font-medium">{c.name}</span>
            </Link>
          ))}
        </nav>
      )}

      <section className="mt-10">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-2xl">Destacados</h2>
          <Link to="/catalogo" className="py-2 text-sm underline">Ver todo</Link>
        </div>
        {!featured.data ? <Status {...featured} />
          : featured.data.length ? <ProductGrid products={featured.data} />
          : <p>Muy pronto verás aquí nuestros favoritos.</p>}
      </section>

      <section className="mt-14 rounded-3xl bg-white p-6">
        <h2 className="text-2xl">Cómo pedir</h2>
        <ol className="mt-4 grid gap-5 md:grid-cols-3">
          {steps.map(([title, text], i) => (
            <li key={title} className="flex gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-rosa font-serif text-lg">{i + 1}</span>
              <div><h3 className="font-bold">{title}</h3><p className="text-sm">{text}</p></div>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
