import { useState } from 'react'

export default function Account({ call }) {
  const [message, setMessage] = useState('')

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    try {
      await call('/api/admin/password', { method: 'PUT', body: Object.fromEntries(new FormData(form)) })
      form.reset()
      setMessage('Contraseña cambiada.')
    } catch (e) {
      setMessage(e.message)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <h2 className="text-xl">Cambiar contraseña</h2>
      <label className="block">Contraseña actual<input name="currentPassword" type="password" className="campo mt-1" autoComplete="current-password" required /></label>
      <label className="block">Contraseña nueva (mínimo 10 caracteres)<input name="newPassword" type="password" className="campo mt-1" autoComplete="new-password" minLength="10" maxLength="64" required /></label>
      {message && <p role="status" className="rounded-xl bg-nube p-3 text-sm">{message}</p>}
      <button className="boton w-full">Cambiar contraseña</button>
    </form>
  )
}
