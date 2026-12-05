import { useEffect, useRef } from 'react'

/**
 * Kaydırınca beliren içerik: eleman ekrana girdiğinde "is-visible" sınıfı eklenir (CSS'te .reveal geçişi).
 * IntersectionObserver: tarayıcının "bu eleman görünür alana girdi mi?" API'si; scroll olayını dinlemekten verimlidir.
 *   const ref = useReveal();  <section ref={ref} className="reveal">...
 */
export default function useReveal() {
  const ref = useRef(null)   // useRef: render'lar arasında kalıcı, değişince yeniden render ETTİRMEYEN kutu (DOM elemanı)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('is-visible')
          observer.disconnect()   // bir kez göründükten sonra izlemeyi bırak
        }
      },
      { threshold: 0.12 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return ref
}
