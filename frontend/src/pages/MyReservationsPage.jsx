import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { getErrorMessage } from '../api/client'
import { cancelReservation, createReview, getMyReservations } from '../api/reservationsApi'
import Alert from '../components/Alert'
import Price from '../components/Price'
import Spinner from '../components/Spinner'
import StatusBadge from '../components/StatusBadge'
import { formatDate } from '../utils/format'

export default function MyReservationsPage() {
  const location = useLocation()
  const created = location.state?.created   // BookingPage'den gelen başarı bilgisi

  const [reservations, setReservations] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState(
    created ? `Rezervasyonunuz oluşturuldu: #${created.id}, ${created.roomTypeName} (oda ${created.roomNumber}).` : '',
  )

  const load = useCallback(() => {
    return getMyReservations()
      .then(setReservations)
      .catch((err) => setError(getErrorMessage(err)))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  /** Listedeki tek bir rezervasyonu sunucudan dönen güncel hâliyle değiştir (tüm listeyi yeniden çekmeden) */
  const replace = (updated) =>
    setReservations((list) => list.map((r) => (r.id === updated.id ? updated : r)))

  const handleCancel = async (r) => {
    if (!window.confirm(`#${r.id} numaralı rezervasyonu iptal etmek istediğinize emin misiniz?`)) return
    setError('')
    try {
      replace(await cancelReservation(r.id))
      setMessage(`#${r.id} numaralı rezervasyon iptal edildi.`)
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const handleReviewed = async () => {
    setMessage('Yorumunuz için teşekkürler!')
    await load()   // reviewed bayrağının güncellenmesi için listeyi yenile
  }

  return (
    <div className="container page">
      <div className="section-head">
        <h1>Rezervasyonlarım</h1>
      </div>

      <Alert type="success">{message}</Alert>
      <Alert>{error}</Alert>

      {!reservations && !error && <Spinner />}
      {reservations?.length === 0 && (
        <div className="empty-state">
          <p>Henüz rezervasyonunuz yok.</p>
          <Link to="/odalar" className="btn btn-primary">Oda ara</Link>
        </div>
      )}

      <div className="reservation-list">
        {reservations?.map((r) => (
          <ReservationCard key={r.id} r={r} onCancel={handleCancel} onReviewed={handleReviewed} />
        ))}
      </div>
    </div>
  )
}

/** Tek rezervasyon kartı. Aynı dosyada küçük bir alt bileşen; props ile veri ve olay fonksiyonlarını alır. */
function ReservationCard({ r, onCancel, onReviewed }) {
  const [reviewOpen, setReviewOpen] = useState(false)

  return (
    <article className="reservation-card">
      {r.roomTypeImageUrl && <img src={r.roomTypeImageUrl} alt={r.roomTypeName} />}
      <div className="reservation-body">
        <div className="reservation-head">
          <div>
            <h3>{r.roomTypeName} <span className="muted">· Oda {r.roomNumber}</span></h3>
            <span className="muted small">Rezervasyon #{r.id}</span>
          </div>
          <StatusBadge status={r.status} />
        </div>

        <div className="reservation-info">
          <div><span>Giriş</span><strong>{formatDate(r.checkInDate)}</strong></div>
          <div><span>Çıkış</span><strong>{formatDate(r.checkOutDate)}</strong></div>
          <div><span>Süre</span><strong>{r.nights} gece · {r.guestCount} kişi</strong></div>
          <div><span>Toplam</span><strong><Price amount={r.grandTotal} showOriginal /></strong></div>
        </div>

        {r.extras.length > 0 && (
          <ul className="extras">
            {r.extras.map((e) => (
              <li key={e.id}>{e.quantity} × {e.name} <Price amount={e.lineTotal} /></li>
            ))}
          </ul>
        )}

        <div className="reservation-actions">
          {r.cancellable && (
            <button type="button" className="btn btn-ghost btn-sm danger" onClick={() => onCancel(r)}>İptal et</button>
          )}
          {r.reviewable && !reviewOpen && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setReviewOpen(true)}>Yorum yaz</button>
          )}
          {r.reviewed && <span className="muted small">✓ Yorumunuz yayında</span>}
        </div>

        {reviewOpen && (
          <ReviewForm reservationId={r.id} onCancel={() => setReviewOpen(false)} onDone={onReviewed} />
        )}
      </div>
    </article>
  )
}

function ReviewForm({ reservationId, onCancel, onDone }) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await createReview(reservationId, { rating, comment: comment.trim() || null })
      await onDone()
    } catch (err) {
      setError(getErrorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <div className="star-input" role="radiogroup" aria-label="Puan">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n}
                  className={n <= rating ? 'on' : ''} onClick={() => setRating(n)} aria-label={`${n} yıldız`}>
            ★
          </button>
        ))}
      </div>
      <div className="field">
        <label htmlFor={`comment-${reservationId}`}>Yorumunuz (isteğe bağlı)</label>
        <textarea id={`comment-${reservationId}`} rows={3} maxLength={1000} value={comment}
                  onChange={(e) => setComment(e.target.value)} placeholder="Konaklamanız nasıldı?" />
      </div>
      <Alert>{error}</Alert>
      <div className="reservation-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}>Vazgeç</button>
        <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
          {submitting ? 'Gönderiliyor...' : 'Yorumu gönder'}
        </button>
      </div>
    </form>
  )
}
