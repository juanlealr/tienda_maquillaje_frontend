import { useState } from 'react'
import Swatch from '../components/Swatch.jsx'
import { productImages } from '../lib/images.js'

const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const MAX_PHOTOS = 8
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const blankShade = () => ({ key: crypto.randomUUID(), shadeName: '', hexColor: '', price: '', stock: 0, imageUrl: '' })

const toForm = (v) => ({
  ...v,
  key: String(v.id),
  hexColor: v.hexColor ?? '',
  price: v.priceOverride ?? '',
  imageUrl: v.imageUrl ?? '',
  previewUrl: v.imageUrl ?? '',
  uploadingImage: false,
})

const shadeBody = (s) => ({
  shadeName: s.shadeName.trim(),
  hexColor: s.hexColor || null,
  price: s.price === '' ? null : Number(s.price),
  stock: Number(s.stock),
  imageUrl: s.imageUrl || null,
})

export default function ProductForm({ call, product, categories, onClose }) {
  const isNew = !product.id
  const [form, setForm] = useState({
    categoryId: product.category?.id ?? categories[0]?.id ?? '',
    name: product.name ?? '',
    brand: product.brand ?? '',
    description: product.description ?? '',
    basePrice: product.basePrice ?? '',
    images: productImages(product),
    featured: product.featured ?? false,
    active: product.active ?? true,
    uploadingImage: false,
  })
  const [shades, setShades] = useState(() => isNew
    ? [{ ...blankShade(), shadeName: 'Único' }]
    : product.variants.map(toForm))
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const field = (name) => ({ value: form[name], onChange: (e) => setForm((old) => ({ ...old, [name]: e.target.value })) })
  const check = (name) => ({ checked: form[name], onChange: (e) => setForm((old) => ({ ...old, [name]: e.target.checked })) })
  const change = (key, patch) => setShades((list) => list.map((s) => (s.key === key ? { ...s, ...patch } : s)))

  async function run(action) {
    setBusy(true)
    setMessage('')
    try {
      await action()
    } catch (e) {
      setMessage(e.message)
    } finally {
      setBusy(false)
    }
  }

  async function uploadImage(file, folder = 'products') {
    if (!file) return null
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      throw new Error('Formato no válido. Selecciona una imagen JPG, PNG o WEBP.')
    }
    if (file.size > MAX_IMAGE_SIZE) {
      throw new Error('La imagen supera los 5 MB. Selecciona un archivo más pequeño.')
    }

    const data = new FormData()
    data.append('file', file)
    data.append('folder', folder)
    const result = await call('/api/admin/uploads/images', { method: 'POST', body: data })
    return result.imageUrl
  }

  async function handleProductImages(event) {
    const files = [...event.target.files]
    event.target.value = ''
    if (!files.length) return
    const room = MAX_PHOTOS - form.images.length
    setBusy(true)
    setForm((old) => ({ ...old, uploadingImage: true }))
    let done = 0
    try {
      for (const file of files.slice(0, room)) {
        setMessage(`Subiendo foto ${done + 1} de ${Math.min(files.length, room)}…`)
        const url = await uploadImage(file, 'products')
        setForm((old) => ({ ...old, images: [...old.images, url] }))
        done++
      }
      setMessage(files.length > room
        ? `Solo caben ${MAX_PHOTOS} fotos; se subieron ${done}. Guarda el producto.`
        : 'Fotos cargadas. No olvides guardar el producto.')
    } catch (e) {
      setMessage(`${e.message} Se subieron ${done} fotos.`)
    } finally {
      setForm((old) => ({ ...old, uploadingImage: false }))
      setBusy(false)
    }
  }

  const movePhoto = (from, to) => setForm((old) => {
    const images = [...old.images]
    images.splice(to, 0, ...images.splice(from, 1))
    return { ...old, images }
  })

  const removePhoto = (index) => setForm((old) => ({ ...old, images: old.images.filter((_, i) => i !== index) }))

  async function handleShadeImage(key, event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const previous = shades.find((s) => s.key === key)
    const previewUrl = URL.createObjectURL(file)
    setBusy(true)
    setMessage('')
    change(key, { previewUrl, uploadingImage: true })
    try {
      const imageUrl = await uploadImage(file, 'variants')
      change(key, { imageUrl, previewUrl: imageUrl, uploadingImage: false })
      setMessage('Fotografía del tono cargada correctamente.')
    } catch (e) {
      change(key, { imageUrl: previous?.imageUrl || '', previewUrl: previous?.imageUrl || '', uploadingImage: false })
      setMessage(e.message)
    } finally {
      setBusy(false)
    }
  }

  function save(event) {
    event.preventDefault()
    if (form.uploadingImage || shades.some((s) => s.uploadingImage)) {
      setMessage('Espera a que terminen de cargarse todas las fotografías.')
      return
    }
    run(async () => {
      const body = {
        categoryId: Number(form.categoryId),
        name: form.name.trim(),
        brand: form.brand.trim() || null,
        description: form.description.trim() || null,
        basePrice: Number(form.basePrice),
        imageUrls: form.images,
        featured: form.featured,
        active: form.active,
      }
      if (isNew) {
        await call('/api/admin/products', { method: 'POST', body: { ...body, variants: shades.map(shadeBody) } })
        onClose('Producto creado.')
      } else {
        await call(`/api/admin/products/${product.id}`, { method: 'PUT', body })
        onClose('Producto guardado.')
      }
    })
  }

  function saveShade(shade) {
    if (!shade.shadeName.trim()) return setMessage('Escribe el nombre del tono.')
    if (shade.uploadingImage) return setMessage('Espera a que termine de cargarse la fotografía del tono.')
    run(async () => {
      const saved = shade.id
        ? await call(`/api/admin/variants/${shade.id}`, { method: 'PUT', body: shadeBody(shade) })
        : await call(`/api/admin/products/${product.id}/variants`, { method: 'POST', body: shadeBody(shade) })
      setShades((list) => list.map((s) => (s.key === shade.key ? toForm(saved) : s)))
      setMessage(`Tono «${saved.shadeName}» guardado.`)
    })
  }

  function removeShade(shade) {
    if (!shade.id) return setShades((list) => list.filter((s) => s.key !== shade.key))
    if (!confirm(`¿Eliminar el tono «${shade.shadeName}»?`)) return
    run(async () => {
      await call(`/api/admin/variants/${shade.id}`, { method: 'DELETE' })
      setShades((list) => list.filter((s) => s.key !== shade.key))
      setMessage('Tono eliminado.')
    })
  }

  function removeProduct() {
    if (!confirm(`¿Eliminar «${product.name}» y todos sus tonos? No se puede deshacer.`)) return
    run(async () => {
      await call(`/api/admin/products/${product.id}`, { method: 'DELETE' })
      onClose('Producto eliminado.')
    })
  }

  const alert = message && <p role="alert" className="rounded-xl bg-nube p-3 text-sm">{message}</p>

  return (
    <form onSubmit={save} className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl">{isNew ? 'Nuevo producto' : 'Editar producto'}</h2>
        <button type="button" className="boton-suave" onClick={() => onClose()}>Volver</button>
      </div>

      <label className="block">Nombre<input className="campo mt-1" required maxLength="150" {...field('name')} /></label>
      <label className="block">Categoría
        <select className="campo mt-1" required {...field('categoryId')}>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label>Marca<input className="campo mt-1" maxLength="80" {...field('brand')} /></label>
        <label>Precio (COP)<input className="campo mt-1" type="number" inputMode="numeric" min="0" required {...field('basePrice')} /></label>
      </div>
      <label className="block">Descripción<textarea className="campo mt-1" rows="3" maxLength="2000" {...field('description')} /></label>

      <section className="space-y-2">
        <span className="block font-medium">Fotos del producto (carrusel)</span>
        <p className="text-sm">La primera es la principal. Hasta {MAX_PHOTOS} fotos, JPG, PNG o WEBP de máximo 5 MB.</p>
        {form.images.length > 0 && (
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {form.images.map((url, i) => (
              <li key={url} className="rounded-xl bg-white p-2">
                <img src={url} alt={`Foto ${i + 1}`} className="aspect-square w-full rounded-lg object-cover" />
                <p className="mt-1 text-center text-xs">{i === 0 ? 'Principal' : `Foto ${i + 1}`}</p>
                <div className="flex justify-between">
                  <button type="button" className="size-10 text-xl disabled:opacity-25" disabled={busy || i === 0} onClick={() => movePhoto(i, i - 1)} aria-label={`Mover foto ${i + 1} antes`}>‹</button>
                  <button type="button" className="min-h-10 text-xs underline" disabled={busy} onClick={() => removePhoto(i)}>Quitar</button>
                  <button type="button" className="size-10 text-xl disabled:opacity-25" disabled={busy || i === form.images.length - 1} onClick={() => movePhoto(i, i + 1)} aria-label={`Mover foto ${i + 1} después`}>›</button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {form.images.length < MAX_PHOTOS && (
          <label className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-dashed border-vino/30 bg-white p-5 text-center hover:bg-nube">
            <span className="font-medium">{form.uploadingImage ? 'Subiendo…' : 'Agregar fotos'}</span>
            <span className="text-xs">Puedes elegir varias a la vez</span>
            <input className="sr-only" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={handleProductImages} disabled={busy} />
          </label>
        )}
      </section>

      <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 accent-vino" {...check('featured')} />Mostrar en el inicio</label>
      <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 accent-vino" {...check('active')} />Visible en la tienda</label>

      <h3 className="pt-2 text-lg">Tonos e inventario</h3>
      {shades.map((s) => (
        <fieldset key={s.key} className="space-y-3 rounded-2xl bg-white p-3">
          <legend className="sr-only">Tono {s.shadeName}</legend>
          <div className="grid grid-cols-[1fr_6rem] gap-3">
            <label>Tono<input className="campo mt-1" required={isNew} maxLength="80" value={s.shadeName} onChange={(e) => change(s.key, { shadeName: e.target.value })} /></label>
            <label>Stock<input className="campo mt-1" type="number" inputMode="numeric" min="0" required={isNew} value={s.stock} onChange={(e) => change(s.key, { stock: e.target.value })} /></label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span>Color</span>
              <div className="mt-1 flex items-center gap-2">
                <input type="color" aria-label="Elegir color" className="h-12 w-16" value={s.hexColor || '#ffffff'} onChange={(e) => change(s.key, { hexColor: e.target.value })} />
                {s.hexColor
                  ? <button type="button" className="py-2 text-sm underline" onClick={() => change(s.key, { hexColor: '' })}>Sin color</button>
                  : <span className="text-sm">Sin color</span>}
              </div>
            </div>
            <label>Precio propio<input className="campo mt-1" type="number" inputMode="numeric" min="0" placeholder="Opcional" value={s.price} onChange={(e) => change(s.key, { price: e.target.value })} /></label>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium">Foto para el círculo del tono (opcional)</span>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-vino/30 px-3 py-2 text-sm hover:bg-nube">
              📷 {s.uploadingImage ? 'Subiendo…' : 'Elegir imagen'}
              <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => handleShadeImage(s.key, e)} />
            </label>
            {s.previewUrl && (
              <div className="flex items-center gap-3">
                <Swatch image={s.previewUrl} color={s.hexColor} className="size-14" />
                <span className="text-sm">Así se verá el tono</span>
                <button type="button" className="py-2 text-sm underline" disabled={busy} onClick={() => change(s.key, { imageUrl: '', previewUrl: '' })}>Quitar foto</button>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" className="boton-suave" disabled={busy || shades.length === 1} onClick={() => removeShade(s)}>Eliminar tono</button>
            {!isNew && <button type="button" className="boton-suave" disabled={busy} onClick={() => saveShade(s)}>Guardar tono</button>}
          </div>
        </fieldset>
      ))}
      <button type="button" className="boton-suave w-full" disabled={busy} onClick={() => setShades((list) => [...list, blankShade()])}>Agregar otro tono</button>

      {alert}
      {!isNew && <p className="text-sm">Los cambios de cada tono se guardan con «Guardar tono».</p>}
      <button className="boton w-full" disabled={busy || form.uploadingImage || shades.some((s) => s.uploadingImage)}>
        {busy ? 'Procesando…' : (isNew ? 'Crear producto' : 'Guardar producto')}
      </button>
      {!isNew && <button type="button" className="w-full py-3 text-sm underline" disabled={busy} onClick={removeProduct}>Eliminar producto</button>}
    </form>
  )
}
