import { useEffect, useState } from 'react'
import { getErrorMessage } from '../../api/client'
import * as api from '../../api/receptionApi'
import Alert from '../../components/Alert'
import Modal from '../../components/Modal'
import { formatTRY } from '../../utils/format'

/** Bir rezervasyonun ek hizmetlerini yönetme penceresi (ekle / çıkar). */
export default function ExtrasModal({ reservation, onClose }) {
  const [current, setCurrent] = useState(reservation)   // her işlemden sonra sunucunun döndürdüğü güncel hâl
  const [extras, setExtras] = useState([])
  const [extraId, setExtraId] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.getActiveExtras()
      .then((list) => {
        setExtras(list)
        if (list.length) setExtraId(String(list[0].id))
      })
      .catch((err) => setError(getErrorMessage(err)))
  }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      setCurrent(await api.addExtra(current.id, Number(extraId), Number(quantity)))
      setQuantity(1)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const handleRemove = async (lineId) => {
    setBusy(true)
    setError('')
    try {
      setCurrent(await api.removeExtra(current.id, lineId))
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const selected = extras.find((x) => String(x.id) === extraId)

  return (
    <Modal title={`Ek hizmetler · #${current.id} ${current.guestName}`} onClose={onClose}>
      <p className="muted">Oda {current.roomNumber} · {current.roomTypeName}</p>

      <ul className="line-list">
        {current.extras.length === 0 && <li className="muted">Henüz ek hizmet eklenmedi.</li>}
        {current.extras.map((line) => (
          <li key={line.id}>
            <span>{line.quantity} × {line.name} <small className="muted">({formatTRY(line.unitPrice)})</small></span>
            <span className="line-right">
              {formatTRY(line.lineTotal)}
              <button type="button" className="icon-btn" disabled={busy} onClick={() => handleRemove(line.id)}
                      aria-label={`${line.name} satırını çıkar`}>✕</button>
            </span>
          </li>
        ))}
        <li className="line-total"><span>Ek hizmet toplamı</span><strong>{formatTRY(current.extrasTotal)}</strong></li>
      </ul>

      <form className="inline-form" onSubmit={handleAdd}>
        <div className="field grow">
          <label htmlFor="extra-select">Hizmet</label>
          <select id="extra-select" value={extraId} onChange={(e) => setExtraId(e.target.value)}>
            {extras.map((x) => <option key={x.id} value={x.id}>{x.name} — {formatTRY(x.price)}</option>)}
          </select>
        </div>
        <div className="field qty">
          <label htmlFor="extra-qty">Adet</label>
          <input id="extra-qty" type="number" min={1} max={50} value={quantity}
                 onChange={(e) => setQuantity(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-primary" disabled={busy || !selected}>Ekle</button>
      </form>
      {selected && <p className="muted small">{selected.description}</p>}
      <Alert>{error}</Alert>
    </Modal>
  )
}
