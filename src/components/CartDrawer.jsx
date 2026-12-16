import { useEffect, useRef, useState } from 'react'
import { api } from '../lib/api.js'
import { useCart } from '../lib/cart.jsx'
import { money } from '../lib/format.js'
import { ChatIcon, CloseIcon } from './Icons.jsx'
import Stepper from './Stepper.jsx'
import Swatch from './Swatch.jsx'

/** Hoja inferior en celular, panel lateral en computador */
export default function CartDrawer() {
  const { items, total, open, setOpen, setQuantity, remove, refresh } = useCart()
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const dialog = useRef(null)

  useEffect(() => {
    const el = dialog.current
    if (open && !el.open) { setError(''); el.showModal(); refresh() }
    if (!open && el.open) el.close()
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open, refresh])

  async function checkout() {
    setSending(true)
    setError('')
    try {
      const res = await api('/api/cart/checkout', {
        method: 'POST',
        body: { items: items.map(({ variantId, quantity }) => ({ variantId, quantity })) },
      })
      // Misma pestaña: el navegador de Instagram bloquea las ventanas nuevas
      window.location.assign(res.whatsappUrl)
    } catch (e) {
      setError(e.message)
      refresh()
    } finally {
      setSending(false)
    }
  }

  return (
    <dialog ref={dialog} onClose={() => setOpen(false)} onClick={(e) => e.target === dialog.current && setOpen(false)}
      aria-label="Tu carrito"
      className="hoja mx-0 mt-auto mb-0 max-h-[88dvh] w-full max-w-none rounded-t-3xl bg-crema p-0 text-vino backdrop:bg-vino-oscuro/50 md:mt-0 md:ml-auto md:h-dvh md:max-h-none md:w-[420px] md:rounded-none md:rounded-l-3xl">
      {open && (
        <div className="flex max-h-[88dvh] flex-col md:h-full md:max-h-none">
          <div className="flex items-center justify-between px-5 pt-4 pb-2">
            <h2 className="text-2xl">Tu carrito</h2>
            <button onClick={() => setOpen(false)} className="grid size-11 place-items-center" aria-label="Cerrar carrito"><CloseIcon /></button>
          </div>

          <ul className="flex-1 divide-y divide-rosa/60 overflow-y-auto px-5">
            {items.length === 0 && <li className="py-10 text-center">Tu carrito está vacío. Explora el catálogo y agrega tus favoritos.</li>}
            {items.map((i) => (
              <li key={i.variantId} className="flex gap-3 py-4">
                <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-nube">
                  {i.image && <img src={i.image} alt="" className="size-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{i.name}</p>
                  <p className="flex items-center gap-1.5 text-sm text-vino/75">
                    {(i.color || i.swatch) && <Swatch image={i.swatch} color={i.color} className="size-5" />}{i.shade}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <Stepper value={i.quantity} max={i.stock} onChange={(q) => setQuantity(i.variantId, q)} />
                    <p className="font-bold">{money(i.price * i.quantity)}</p>
                  </div>
                  <button onClick={() => remove(i.variantId)} className="mt-1 py-1 text-sm underline">Quitar</button>
                </div>
              </li>
            ))}
          </ul>

          <div className="border-t border-rosa bg-white px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {error && <p role="alert" className="mb-3 rounded-xl bg-nube p-3 text-sm">{error}</p>}
            {items.length > 0 ? (
              <>
                <p className="mb-3 flex justify-between text-lg"><span>Total</span><strong>{money(total)}</strong></p>
                <button onClick={checkout} disabled={sending} className="boton w-full">
                  <ChatIcon />{sending ? 'Abriendo WhatsApp…' : 'Pedir por WhatsApp'}
                </button>
                <p className="mt-2 text-center text-xs text-vino/75">No pagas aquí. Coordinamos pago y envío por chat.</p>
              </>
            ) : (
              <button onClick={() => setOpen(false)} className="boton w-full">Seguir mirando</button>
            )}
          </div>
        </div>
      )}
    </dialog>
  )
}
