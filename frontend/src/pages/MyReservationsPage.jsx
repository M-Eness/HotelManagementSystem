import { useCallback, useEffect, useId, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { getErrorMessage } from '../api/client'
import { cancelReservation, createReview, getMyReservations, updateReview } from '../api/reservationsApi'
import Alert from '../components/Alert'
import Price from '../components/Price'
import Spinner from '../components/Spinner'
import Stars from '../components/Stars'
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

  const handleReviewed = async (edited) => {
    setMessage(edited ? 'Yorumunuz güncellendi.' : 'Yorumunuz için teşekkürler!')
    window.scrollTo({ top: 0, behavior: 'smooth' })   // mesaj sayfanın üstünde; liste uzunsa görünmeyebilir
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
  // null: form kapalı, 'new': yeni yorum, 'edit': mevcut yorumu düzenleme
  const [formMode, setFormMode] = useState(null)

  // Başarılı gönderimde formu KAPAT. Kapatılmasaydı form "Gönderiliyor..." durumunda
  // kilitli butonla ekranda kalıyordu (yorum kaydedilmiş olsa bile).
  const handleDone = async () => {
    const edited = formMode === 'edit'
    setFormMode(null)
    await onReviewed(edited)
  }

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

        {/* Yazılmış yorum: düzenleme formu açık değilken göster */}
        {r.review && formMode !== 'edit' && (
          <div className="my-review">
            <div className="my-review-head">
              <span className="muted small">Yorumunuz</span>
              <Stars value={r.review.rating} />
            </div>
            {r.review.comment ? <p>{r.review.comment}</p> : <p className="muted">(yorum metni yok)</p>}
            <span className="muted small">
              {formatDate(r.review.createdAt.slice(0, 10))}
              {r.review.editedAt && ` · düzenlendi ${formatDate(r.review.editedAt.slice(0, 10))}`}
            </span>
          </div>
        )}

        <div className="reservation-actions">
          {r.cancellable && (
            <button type="button" className="btn btn-ghost btn-sm danger" onClick={() => onCancel(r)}>İptal et</button>
          )}
          {r.reviewable && !formMode && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setFormMode('new')}>Yorum yaz</button>
          )}
          {r.review && !formMode && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFormMode('edit')}>Yorumu düzenle</button>
          )}
        </div>

        {formMode === 'new' && r.reviewable && (
          <ReviewForm
            onSubmit={(review) => createReview(r.id, review)}
            submitLabel="Yorumu gönder"
            onCancel={() => setFormMode(null)}
            onDone={handleDone}
          />
        )}
        {formMode === 'edit' && r.review && (
          <ReviewForm
            initial={r.review}
            onSubmit={(review) => updateReview(r.id, review)}
            submitLabel="Değişiklikleri kaydet"
            onCancel={() => setFormMode(null)}
            onDone={handleDone}
          />
        )}
      </div>
    </article>
  )
}

/**
 * Yorum formu. Hem yeni yorum hem düzenleme için kullanılır:
 * initial verilirse alanlar mevcut değerlerle dolar; hangi API'nin çağrılacağına onSubmit karar verir.
 */
function ReviewForm({ initial, onSubmit, submitLabel, onCancel, onDone }) {
  const commentId = useId()   // useId: her form örneği için benzersiz id (aynı sayfada birden çok form açık olabilir)
  const [rating, setRating] = useState(initial?.rating ?? 5)
  const [comment, setComment] = useState(initial?.comment ?? '')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const unchanged = initial && rating === initial.rating && comment.trim() === (initial.comment ?? '')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await onSubmit({ rating, comment: comment.trim() || null })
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
        <label htmlFor={commentId}>Yorumunuz (isteğe bağlı)</label>
        <textarea id={commentId} rows={3} maxLength={1000} value={comment}
                  onChange={(e) => setComment(e.target.value)} placeholder="Konaklamanız nasıldı?" />
      </div>
      <Alert>{error}</Alert>
      <div className="reservation-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}>Vazgeç</button>
        <button type="submit" className="btn btn-primary btn-sm" disabled={submitting || unchanged}>
          {submitting ? 'Kaydediliyor...' : submitLabel}
        </button>
      </div>
    </form>
  )
}
