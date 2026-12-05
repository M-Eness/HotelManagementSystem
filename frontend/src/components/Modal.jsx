import { useEffect } from 'react'

/** Basit modal pencere. Esc tuşu veya arka plana tıklama ile kapanır. */
export default function Modal({ title, onClose, children, wide = false }) {
  // Pencere açıkken klavyeden Esc'yi dinle; kapanınca dinleyiciyi kaldır (temizlik fonksiyonu)
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={'modal' + (wide ? ' modal-wide' : '')} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Kapat">✕</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}
