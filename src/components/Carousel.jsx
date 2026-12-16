import { useRef, useState } from 'react'

/** Se desliza con el dedo; en computador tiene flechas. */
export default function Carousel({ images, alt }) {
  const track = useRef(null)
  const [current, setCurrent] = useState(0)

  if (!images.length) {
    return <div className="grid aspect-square place-items-center rounded-3xl bg-nube font-script text-4xl md:aspect-[4/5]">Dulce Brillo</div>
  }

  const go = (index) => track.current.scrollTo({ left: index * track.current.clientWidth, behavior: 'smooth' })
  const arrow = 'absolute top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-crema/90 text-2xl disabled:opacity-0 md:grid'

  return (
    <div role="region" aria-roledescription="carrusel" aria-label={`Fotos de ${alt}`}>
      <div className="relative">
        <div ref={track} onScroll={(e) => setCurrent(Math.round(e.target.scrollLeft / e.target.clientWidth))}
          className="flex snap-x snap-mandatory overflow-x-auto rounded-3xl bg-nube [scrollbar-width:none]">
          {images.map((src, i) => (
            <img key={src} src={src} alt={`${alt}, foto ${i + 1} de ${images.length}`} loading={i ? 'lazy' : 'eager'}
              className="aspect-square w-full shrink-0 snap-center object-cover md:aspect-[4/5]" />
          ))}
        </div>
        {images.length > 1 && (
          <>
            <button type="button" className={`${arrow} left-3`} disabled={current === 0} onClick={() => go(current - 1)} aria-label="Foto anterior">‹</button>
            <button type="button" className={`${arrow} right-3`} disabled={current === images.length - 1} onClick={() => go(current + 1)} aria-label="Foto siguiente">›</button>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex justify-center">
          {images.map((src, i) => (
            <button type="button" key={src} onClick={() => go(i)} aria-label={`Ver foto ${i + 1}`} aria-current={i === current} className="grid size-8 place-items-center">
              <span className={`block h-2 rounded-full ${i === current ? 'w-5 bg-vino' : 'w-2 bg-vino/30'}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
