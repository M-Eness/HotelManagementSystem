import Modal from '../../components/Modal'
import Price from '../../components/Price'
import { formatDate, formatTRY } from '../../utils/format'

/** Check-out sonrası ödeme özeti (fatura). Tutarlar TL; seçili para birimi karşılığı bilgi amaçlı. */
export default function InvoiceModal({ reservation: r, onClose }) {
  return (
    <Modal title={`Ödeme özeti · #${r.id}`} onClose={onClose}>
      <p>
        <strong>{r.guestName}</strong> · Oda {r.roomNumber} ({r.roomTypeName})<br />
        <span className="muted">{formatDate(r.checkInDate)} → {formatDate(r.checkOutDate)} · {r.nights} gece</span>
      </p>
      <ul className="line-list">
        <li><span>Konaklama ({r.nights} gece)</span><span>{formatTRY(r.roomTotal)}</span></li>
        {r.extras.map((line) => (
          <li key={line.id}><span>{line.quantity} × {line.name}</span><span>{formatTRY(line.lineTotal)}</span></li>
        ))}
        <li className="line-total"><span>Ödenecek toplam</span><strong>{formatTRY(r.grandTotal)}</strong></li>
      </ul>
      <p className="muted small">Seçili para birimiyle yaklaşık: <Price amount={r.grandTotal} /></p>
      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={() => window.print()}>Yazdır</button>
        <button type="button" className="btn btn-primary" onClick={onClose}>Tamam</button>
      </div>
    </Modal>
  )
}
