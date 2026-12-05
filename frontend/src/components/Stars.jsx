/** Puanı yıldız olarak gösterir: 4 -> ★★★★☆, 4.5 -> ★★★★☆ (tam yıldızlar; kesin değer yanında yazılır) */
export default function Stars({ value, label }) {
  const rounded = Math.floor(value)
  return (
    <span className="stars" aria-label={label ?? `5 üzerinden ${value}`}>
      {'★'.repeat(rounded)}
      <span className="stars-empty">{'★'.repeat(5 - rounded)}</span>
    </span>
  )
}
