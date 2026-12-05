import { useRef, useState } from 'react'
import Lightbox from './Lightbox'

/**
 * Oda detayındaki büyük galeri: ana görsel + oklar + sayaç + küçük resim şeridi.
 * Görsele tıklayınca tam ekran (Lightbox) açılır. Mobilde parmakla kaydırılabilir.
 */
export default function Gallery({ images, alt }) {
  const [index, setIndex] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const touchX = useRef(null)
  const thumbsRef = useRef(null)
  const count = images.length

  if (count === 0) return null

  const show = (i) => {
    setIndex(i)
    // Seçilen küçük resmi şeritte görünür alana kaydır
    thumbsRef.current?.children[i]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  }
  const go = (step) => show((index + step + count) % count)

  const onKeyDown = (e) => {
    // Tam ekran açıkken tuşları Lightbox dinliyor; burada da işlersek tek basış iki görsel atlatır
    if (fullscreen) return
    if (e.key === 'ArrowRight') go(1)
    if (e.key === 'ArrowLeft') go(-1)
    if (e.key === 'Enter') setFullscreen(true)
  }
  const onTouchStart = (e) => (touchX.current = e.touches[0].clientX)
  const onTouchEnd = (e) => {
    if (touchX.current == null) return
    const dx = e.changedTouches[0].clientX - touchX.current
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
    touchX.current = null
  }

  return (
    <div className="gallery">
      {/* tabIndex=0: klavyeyle odaklanıp ok tuşlarıyla gezilebilsin */}
      <div className="gallery-stage" tabIndex={0} onKeyDown={onKeyDown} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
           aria-roledescription="galeri" aria-label={`${alt} galerisi, ${index + 1} / ${count}`}>
        <img key={images[index]} src={images[index]} alt={`${alt} — görsel ${index + 1}`} onClick={() => setFullscreen(true)} />
        {count > 1 && (
          <>
            <button type="button" className="gallery-nav prev" onClick={() => go(-1)} aria-label="Önceki görsel">‹</button>
            <button type="button" className="gallery-nav next" onClick={() => go(1)} aria-label="Sonraki görsel">›</button>
          </>
        )}
        <span className="gallery-count">{index + 1} / {count}</span>
        <button type="button" className="btn btn-light btn-sm gallery-expand" onClick={() => setFullscreen(true)}>
          ⤢ Tam ekran
        </button>
      </div>

      {count > 1 && (
        <div className="gallery-thumbs" ref={thumbsRef}>
          {images.map((src, i) => (
            <button key={src} type="button" className={i === index ? 'on' : ''} onClick={() => show(i)}
                    aria-label={`Görsel ${i + 1}`} aria-current={i === index}>
              <img src={src.replace('w=1600', 'w=300')} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {fullscreen && (
        <Lightbox images={images} index={index} onIndex={show} onClose={() => setFullscreen(false)} title={alt} />
      )}
    </div>
  )
}
