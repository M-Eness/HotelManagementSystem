import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { getErrorMessage } from '../api/client'
import { getRoomType, getRoomTypeReviews } from '../api/roomsApi'
import Alert from '../components/Alert'
import Gallery from '../components/Gallery'
import Price from '../components/Price'
import SearchForm from '../components/SearchForm'
import Spinner from '../components/Spinner'
import Stars from '../components/Stars'
import { HOTEL } from '../config/hotel'
import { formatDate } from '../utils/format'

export default function RoomTypeDetailPage() {
  const { id } = useParams()   // /odalar/:id -> adres çubuğundaki id
  const navigate = useNavigate()

  // Sonucu hangi id'ye ait olduğuyla saklıyoruz; başka bir odaya geçilince eski veri gösterilmez
  const [result, setResult] = useState({ id: null, roomType: null, reviews: [], error: '' })
  const current = result.id === id ? result : { roomType: null, reviews: [], error: '' }
  const { roomType, reviews, error } = current

  useEffect(() => {
    let cancelled = false
    // İki isteği PARALEL gönder, ikisi de bitince devam et
    Promise.all([getRoomType(id), getRoomTypeReviews(id)])
      .then(([rt, rv]) => !cancelled && setResult({ id, roomType: rt, reviews: rv, error: '' }))
      .catch((err) => !cancelled && setResult({ id, roomType: null, reviews: [], error: getErrorMessage(err) }))
    return () => {
      cancelled = true
    }
  }, [id])

  // Bu oda tipi için arama: odalar sayfasına arama parametreleriyle git
  const handleSearch = (values) => {
    navigate(`/odalar?checkIn=${values.checkIn}&checkOut=${values.checkOut}&guests=${values.guests}`)
  }

  if (error) {
    return (
      <div className="container page">
        <Alert>{error}</Alert>
        <Link to="/odalar">‹ Tüm odalar</Link>
      </div>
    )
  }
  if (!roomType) return <div className="container page"><Spinner /></div>

  const gallery = roomType.gallery?.length ? roomType.gallery : [roomType.imageUrl].filter(Boolean)
  // Uzun açıklama boş satırlarla paragraflara bölünür
  const paragraphs = (roomType.longDescription ?? '').split(/\n\s*\n/).filter((p) => p.trim())

  return (
    <div className="container page">
      <Link to="/odalar" className="back-link">‹ Odalar ve Süitler</Link>

      <div className="detail-head">
        <div>
          <p className="eyebrow">{HOTEL.fullNameUpper}</p>
          <h1>{roomType.name}</h1>
        </div>
        {roomType.averageRating != null && (
          <div className="rating-block">
            <Stars value={roomType.averageRating} /> <strong>{roomType.averageRating.toFixed(1)}</strong>
            <span className="muted"> · {reviews.length} misafir yorumu</span>
          </div>
        )}
      </div>

      <Gallery images={gallery} alt={roomType.name} />

      <div className="detail-grid">
        <div>
          <p className="lead-text">{roomType.description}</p>

          <div className="fact-chips">
            {roomType.sizeSqm && <div className="fact-chip"><span>Büyüklük</span><strong>{roomType.sizeSqm} m²</strong></div>}
            <div className="fact-chip"><span>Kapasite</span><strong>{roomType.capacity} kişi</strong></div>
            {roomType.bedType && <div className="fact-chip"><span>Yatak</span><strong>{roomType.bedType}</strong></div>}
            {roomType.viewType && <div className="fact-chip"><span>Manzara</span><strong>{roomType.viewType}</strong></div>}
          </div>

          {paragraphs.length > 0 && (
            <div className="long-text">
              {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
            </div>
          )}

          {roomType.amenities?.length > 0 && (
            <section className="detail-section">
              <h2>Oda olanakları</h2>
              <ul className="amenities">
                {roomType.amenities.map((a) => <li key={a}>{a}</li>)}
              </ul>
            </section>
          )}

          <section className="detail-section reviews">
            <h2>Misafir yorumları</h2>
            {reviews.length === 0 && <p className="muted">Bu oda için henüz yorum yapılmamış.</p>}
            {reviews.map((r) => (
              <article key={r.id} className="review">
                <div className="review-head">
                  <strong>{r.guestDisplayName}</strong>
                  <Stars value={r.rating} />
                </div>
                {r.comment && <p>{r.comment}</p>}
                <span className="muted small">
                  Konaklama: {formatDate(r.stayDate)}{r.editedAt && ' · düzenlendi'}
                </span>
              </article>
            ))}
          </section>
        </div>

        <aside className="booking-box">
          <div className="price-line">
            <Price amount={roomType.pricePerNight} />
            <span className="muted">/ gece</span>
          </div>
          <p className="muted small">Vergiler dahil · Ücretsiz iptal (girişten önce)</p>
          <SearchForm initial={{ guests: Math.min(2, roomType.capacity) }} onSearch={handleSearch} submitLabel="Müsaitliği gör" compact />
          <p className="note">Giriş {HOTEL.checkInTime}'dan itibaren · Çıkış {HOTEL.checkOutTime}'ye kadar</p>
        </aside>
      </div>
    </div>
  )
}
