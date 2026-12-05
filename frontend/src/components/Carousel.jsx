import { useRef, useState } from 'react'
import { Link } from 'react-router'

/**
 * Kart içi küçük görsel kaydırıcı: oklar (fareyle üzerine gelince), noktalar ve parmakla kaydırma.
 * Görsellerin hepsi yan yana bir şeritte durur; şerit translateX ile kaydırılır (CSS geçişiyle akıcı).
 */
export default function Carousel({ images, alt, to }) {
  const [index, setIndex] = useState(0)
  const touchX = useRef(null)
  const count = images.length

  if (count === 0) return <div className="carousel" />

  const go = (step) => setIndex((i) => (i + step + count) % count)
  const onTouchStart = (e) => (touchX.current = e.touches[0].clientX)
  const onTouchEnd = (e) => {
    if (touchX.current == null) return
    const dx = e.changedTouches[0].clientX - touchX.current
    if (Math.abs(dx) > 40) setIndex((i) => (i + (dx < 0 ? 1 : -1) + count) % count)
    touchX.current = null
  }

  return (
    // Butonlar bağlantının DIŞINDA: <a> içine <button> koymak geçersiz HTML'dir
    <div className="carousel" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <Link to={to} className="carousel-link" aria-label={`${alt} detayları`}>
        <div className="carousel-track" style={{ transform: `translateX(-${index * 100}%)` }}>
          {images.map((src, i) => (
            // İlk görsel hemen, diğerleri ihtiyaç olunca yüklenir
            <img key={src} src={src.replace('w=1600', 'w=900')} alt={i === 0 ? alt : ''} loading={i === 0 ? 'eager' : 'lazy'} />
          ))}
        </div>
      </Link>
      {count > 1 && (
        <>
          <button type="button" className="carousel-btn prev" onClick={() => go(-1)} aria-label="Önceki görsel">‹</button>
          <button type="button" className="carousel-btn next" onClick={() => go(1)} aria-label="Sonraki görsel">›</button>
          <div className="carousel-dots">
            {images.map((src, i) => (
              <button key={src} type="button" className={i === index ? 'on' : ''} aria-label={`Görsel ${i + 1}`}
                      onClick={() => setIndex(i)} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
