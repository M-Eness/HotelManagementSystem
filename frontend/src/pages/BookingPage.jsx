import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { getErrorMessage } from '../api/client'
import { createReservation } from '../api/reservationsApi'
import { searchAvailability } from '../api/roomsApi'
import Alert from '../components/Alert'
import Price from '../components/Price'
import Spinner from '../components/Spinner'
import { useAuth } from '../context/AuthContext'
import { validateStay } from '../utils/dates'
import { formatDate } from '../utils/format'

/** Rezervasyon onay sayfası (giriş gerekli). Seçim URL'den okunur, müsaitlik son kez kontrol edilir. */
export default function BookingPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const roomTypeId = Number(params.get('roomTypeId'))
  const stay = {
    checkIn: params.get('checkIn') ?? '',
    checkOut: params.get('checkOut') ?? '',
    guests: Number(params.get('guests')) || 1,
  }
  const invalid = !roomTypeId ? 'Oda tipi seçilmedi.' : validateStay(stay)

  const [offer, setOffer] = useState(null)   // bu oda tipi için AvailabilityResponse
  const [loading, setLoading] = useState(!invalid)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { checkIn, checkOut, guests } = stay

  useEffect(() => {
    if (invalid) return
    let cancelled = false
    searchAvailability({ checkIn, checkOut, guests })
      .then((list) => {
        if (cancelled) return
        const match = list.find((a) => a.roomType.id === roomTypeId)
        if (!match) setError('Seçilen oda tipi bu kişi sayısı için uygun değil.')
        setOffer(match ?? null)
      })
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [invalid, roomTypeId, checkIn, checkOut, guests])

  const handleConfirm = async () => {
    setSubmitting(true)
    setError('')
    try {
      const created = await createReservation({
        roomTypeId,
        checkIn: stay.checkIn,
        checkOut: stay.checkOut,
        guestCount: stay.guests,
      })
      // Başarı mesajını yönlendirilen sayfaya state ile taşı
      navigate('/rezervasyonlarim', {
        replace: true,
        state: { created: { id: created.id, roomNumber: created.roomNumber, roomTypeName: created.roomTypeName } },
      })
    } catch (err) {
      // 409: biz bu sayfadayken son oda başkası tarafından alınmış olabilir (backend'deki kilit)
      setError(getErrorMessage(err, 'Rezervasyon oluşturulamadı.'))
      setSubmitting(false)
    }
  }

  if (invalid) {
    return (
      <div className="container page narrow">
        <Alert>{invalid}</Alert>
        <Link to="/odalar">Odalara dön</Link>
      </div>
    )
  }

  return (
    <div className="container page narrow">
      <Link to={`/odalar?checkIn=${stay.checkIn}&checkOut=${stay.checkOut}&guests=${stay.guests}`} className="back-link">
        ← Arama sonuçlarına dön
      </Link>
      <h1>Rezervasyonu onaylayın</h1>

      {loading && <Spinner label="Müsaitlik kontrol ediliyor..." />}
      <Alert>{error}</Alert>

      {offer && (
        <div className="summary-card">
          {offer.roomType.imageUrl && <img src={offer.roomType.imageUrl} alt={offer.roomType.name} />}
          <div className="summary-body">
            <h2>{offer.roomType.name}</h2>
            <dl className="summary-list">
              <dt>Giriş</dt><dd>{formatDate(stay.checkIn)} <span className="muted">· 14:00'ten itibaren</span></dd>
              <dt>Çıkış</dt><dd>{formatDate(stay.checkOut)} <span className="muted">· 12:00'ye kadar</span></dd>
              <dt>Süre</dt><dd>{offer.nights} gece</dd>
              <dt>Kişi</dt><dd>{stay.guests}</dd>
              <dt>Misafir</dt><dd>{user.fullName}</dd>
              <dt>Gecelik</dt><dd><Price amount={offer.roomType.pricePerNight} /></dd>
            </dl>
            <div className="summary-total">
              <span>Toplam</span>
              <Price amount={offer.totalPrice} showOriginal />
            </div>
            <p className="muted small">
              Ödeme otelde TL olarak alınır. Ek hizmetler (kahvaltı, transfer vb.) konaklama sırasında resepsiyondan eklenir.
            </p>

            {offer.availableRooms === 0 ? (
              <Alert type="warning">Bu tarihlerde {offer.roomType.name} için boş oda kalmadı.</Alert>
            ) : (
              <button type="button" className="btn btn-primary btn-block" onClick={handleConfirm} disabled={submitting}>
                {submitting ? 'Rezervasyon oluşturuluyor...' : 'Rezervasyonu onayla'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
