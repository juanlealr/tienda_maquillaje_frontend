/** Estados de carga y error */
export default function Status({ error, slow, retry }) {
  if (error) {
    return (
      <div role="alert" className="py-10 text-center">
        <p>{error.message}</p>
        <button onClick={retry} className="boton mt-4">Intentar de nuevo</button>
      </div>
    )
  }
  return (
    <p role="status" className="py-10 text-center">
      {slow ? 'La tienda está despertando. Puede tardar un minuto la primera vez.' : 'Cargando…'}
    </p>
  )
}
