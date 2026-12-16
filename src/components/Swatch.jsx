/** Círculo de un tono: su foto si la tiene; si no, su color. */
export default function Swatch({ image, color, className = 'size-4' }) {
  return (
    <span className={`block shrink-0 overflow-hidden rounded-full bg-nube ring-1 ring-vino/20 ${className}`} style={{ backgroundColor: color || undefined }}>
      {image && <img src={image} alt="" loading="lazy" className="size-full object-cover" />}
    </span>
  )
}
