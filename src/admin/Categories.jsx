import { useCallback, useEffect, useState } from 'react'

const toSlug = (text) => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export default function Categories({ call }) {
  const [list, setList] = useState([])
  const [editing, setEditing] = useState(null)
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')

  const load = useCallback(() => call('/api/categories').then(setList).catch((e) => setMessage(e.message)), [call])
  useEffect(() => { load() }, [load])

  async function run(action) {
    setMessage('')
    try {
      await action()
      setName('')
      setEditing(null)
      await load()
    } catch (e) {
      setMessage(e.message)
    }
  }

  function submit(event) {
    event.preventDefault()
    const body = { name: name.trim(), slug: toSlug(name) }
    if (!body.slug) return setMessage('Usa al menos una letra o número.')
    run(() => call(editing ? `/api/admin/categories/${editing}` : '/api/admin/categories', { method: editing ? 'PUT' : 'POST', body }))
  }

  return (
    <div>
      <form onSubmit={submit} className="space-y-2">
        <label className="block">{editing ? 'Nuevo nombre' : 'Nueva categoría'}
          <input className="campo mt-1" required maxLength="80" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <div className="flex gap-2">
          <button className="boton flex-1">{editing ? 'Guardar categoría' : 'Crear categoría'}</button>
          {editing && <button type="button" className="boton-suave" onClick={() => { setEditing(null); setName('') }}>Cancelar</button>}
        </div>
      </form>
      {message && <p role="alert" className="mt-3 rounded-xl bg-nube p-3 text-sm">{message}</p>}
      <ul className="mt-5 space-y-2">
        {list.map((c) => (
          <li key={c.id} className="flex items-center gap-2 rounded-2xl bg-white p-3">
            <span className="flex-1 font-medium">{c.name}</span>
            <button className="boton-suave" onClick={() => { setEditing(c.id); setName(c.name) }}>Editar</button>
            <button className="boton-suave" onClick={() => confirm(`¿Eliminar «${c.name}»?`) && run(() => call(`/api/admin/categories/${c.id}`, { method: 'DELETE' }))}>Eliminar</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
