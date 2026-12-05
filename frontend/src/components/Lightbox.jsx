import { useEffect, useRef } from 'react'

/**
 * Tam ekran görsel görüntüleyici. Klavye (← → Esc), butonlar ve kaydırma (swipe) ile gezilir.
 * index/onIndex üst bileşende tutulur (kontrollü bileşen): galeri ile aynı görsel senkron kalır.
 */
export default function Lightbox({ images, index, onIndex, onClose, title, captions }) {
  const touchX = useRef(null)
  const count = images.length
  const go = (step) => onIndex((index + step + count) % count)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onIndex((index + 1) % count)
      if (e.key === 'ArrowLeft') onIndex((index - 1 + count) % count)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'   // arka plan kaymasın
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [index, count, onIndex, onClose])

  const onTouchStart = (e) => (touchX.current = e.touches[0].clientX)
  const onTouchEnd = (e) => {
    if (touchX.current == null) return
    const dx = e.changedTouches[0].clientX - touchX.current
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
    touchX.current = null
  }

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={title ?? 'Görsel galerisi'}>
      <div className="lightbox-top">
        <span>{index + 1} / {count}</span>
        <button type="button" className="lightbox-close" onClick={onClose} aria-label="Kapat">✕</button>
      </div>
      <div className="lightbox-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
           onClick={(e) => e.target === e.currentTarget && onClose()}>
        {count > 1 && <button type="button" className="gallery-nav prev" onClick={() => go(-1)} aria-label="Önceki görsel">‹</button>}
        {/* key: görsel değişince <img> yeniden oluşur ve geçiş animasyonu tekrar oynar */}
        <img key={images[index]} src={images[index]} alt={captions?.[index]?.title ?? title ?? ''} />
        {count > 1 && <button type="button" className="gallery-nav next" onClick={() => go(1)} aria-label="Sonraki görsel">›</button>}
      </div>
      {captions?.[index] && (
        <div className="lightbox-caption">
          <strong>{captions[index].title}</strong>
          {captions[index].text}
        </div>
      )}
    </div>
  )
}
