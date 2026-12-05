import { useEffect } from 'react'
import { useLocation } from 'react-router'

/**
 * SPA'da sayfa değişince tarayıcı kaydırma konumunu sıfırlamaz (sayfa yeniden yüklenmediği için).
 * Adres değişince en üste çıkar; adreste #bölüm varsa o bölüme kayar. Ekranda hiçbir şey çizmez.
 */
export default function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      // Hedef bölüm bir sonraki çizimde oluşabilir; ayrıca üstteki içerik (ör. API'den gelen oda kartları)
      // sonradan yüklenip sayfayı uzatabilir. Bu yüzden kısa aralıklarla birkaç kez hedefe kaydırıyoruz.
      const scroll = () => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
      const timers = [80, 700, 1500].map((ms) => setTimeout(scroll, ms))
      return () => timers.forEach(clearTimeout)
    }
    window.scrollTo({ top: 0 })
  }, [pathname, hash])

  return null
}
