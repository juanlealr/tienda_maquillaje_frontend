import { useState } from 'react'
import { api } from '../lib/api.js'

export default function Login({ notice, onLogin }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const body = Object.fromEntries(new FormData(event.currentTarget))
      onLogin((await api('/api/auth/login', { method: 'POST', body })).token)
    } catch (e) {
      setError(e.message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-sm flex-col gap-4 px-4 py-10">
      <img src="/nombre.webp" alt="Dulce Brillo" className="mx-auto w-40" />
      <h1 className="text-center text-2xl">Ingresar al panel</h1>
      {(error || notice) && <p role="alert" className="rounded-xl bg-nube p-3 text-sm">{error || notice}</p>}
      <label>Usuario<input name="username" className="campo mt-1" autoComplete="username" autoCapitalize="none" required /></label>
      <label>Contraseña<input name="password" type="password" className="campo mt-1" autoComplete="current-password" required /></label>
      <button className="boton" disabled={busy}>{busy ? 'Ingresando…' : 'Ingresar'}</button>
    </form>
  )
}
