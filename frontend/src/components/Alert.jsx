/** Bilgi / hata / başarı kutusu. children boşsa hiçbir şey çizmez. */
export default function Alert({ type = 'error', children }) {
  if (!children) return null
  return (
    <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  )
}
