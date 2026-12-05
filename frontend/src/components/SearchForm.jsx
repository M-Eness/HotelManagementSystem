import { useState } from 'react'
import { addDays, todayISO, validateStay } from '../utils/dates'

/**
 * Tarih + kişi sayısı arama formu. Ana sayfada, odalar sayfasında ve oda detayında tekrar kullanılır.
 * Formun KENDİ state'i var; "Ara"ya basılınca değerleri üst bileşene onSearch ile bildirir
 * (veri aşağı props ile, olaylar yukarı callback ile akar).
 */
export default function SearchForm({ initial = {}, onSearch, submitLabel = 'Müsaitlik ara', compact = false }) {
  const today = todayISO()
  const [values, setValues] = useState({
    checkIn: initial.checkIn || today,
    checkOut: initial.checkOut || addDays(initial.checkIn || today, 2),
    guests: Number(initial.guests) || 2,
  })
  const [error, setError] = useState('')

  const update = (field, value) => {
    const next = { ...values, [field]: value }
    // Giriş tarihi çıkıştan sonraya alınırsa çıkışı otomatik 1 gün sonraya kaydır
    if (field === 'checkIn' && next.checkOut <= value) {
      next.checkOut = addDays(value, 1)
    }
    setValues(next)
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const problem = validateStay(values)
    if (problem) {
      setError(problem)
      return
    }
    onSearch(values)
  }

  return (
    <form className={'search-form' + (compact ? ' compact' : '')} onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="sf-in">Giriş</label>
        <input id="sf-in" type="date" min={today} value={values.checkIn}
               onChange={(e) => update('checkIn', e.target.value)} required />
      </div>
      <div className="field">
        <label htmlFor="sf-out">Çıkış</label>
        <input id="sf-out" type="date" min={addDays(values.checkIn, 1)} value={values.checkOut}
               onChange={(e) => update('checkOut', e.target.value)} required />
      </div>
      <div className="field field-guests">
        <label htmlFor="sf-guests">Kişi</label>
        <select id="sf-guests" value={values.guests} onChange={(e) => update('guests', Number(e.target.value))}>
          {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </div>
      <button type="submit" className="btn btn-primary">{submitLabel}</button>
      {error && <p className="search-error" role="alert">{error}</p>}
    </form>
  )
}
