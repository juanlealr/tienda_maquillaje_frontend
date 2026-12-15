export default function Stepper({ value, max, onChange }) {
  const button = 'size-11 text-xl disabled:opacity-30'
  return (
    <div className="inline-flex items-center rounded-full border border-rosa bg-white">
      <button type="button" className={button} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Quitar una unidad">−</button>
      <span className="w-6 text-center font-medium" aria-live="polite">{value}</span>
      <button type="button" className={button} onClick={() => onChange(value + 1)} disabled={value >= Math.min(max, 100)} aria-label="Agregar una unidad">+</button>
    </div>
  )
}
