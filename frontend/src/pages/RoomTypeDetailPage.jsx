import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { getErrorMessage } from '../api/client'
import { getRoomType, getRoomTypeReviews } from '../api/roomsApi'
import Alert from '../components/Alert'
import Price from '../components/Price'
import SearchForm from '../components/SearchForm'
import Spinner from '../components/Spinner'
import Stars from '../components/Stars'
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
        <Link to="/odalar">← Tüm odalar</Link>
      </div>
    )
  }
  if (!roomType) return <div className="container page"><Spinner /></div>

  return (
    <div className="container page">
      <Link to="/odalar" className="back-link">← Tüm odalar</Link>

      <div className="detail-grid">
        <div>
          {roomType.imageUrl && <img className="detail-image" src={roomType.imageUrl} alt={roomType.name} />}
          <h1>{roomType.name}</h1>
          <p className="lead-text">{roomType.description}</p>
          <ul className="facts">
            <li><span>Kapasite</span><strong>En fazla {roomType.capacity} kişi</strong></li>
            <li><span>Gecelik fiyat</span><strong><Price amount={roomType.pricePerNight} showOriginal /></strong></li>
            <li>
              <span>Misafir puanı</span>
              <strong>
                {roomType.averageRating != null
                  ? <><Stars value={roomType.averageRating} /> {roomType.averageRating.toFixed(1)} ({reviews.length} yorum)</>
                  : 'Henüz yorum yok'}
              </strong>
            </li>
          </ul>
        </div>

        <aside className="booking-box">
          <h2>Müsaitlik</h2>
          <p className="muted">Tarih seçin, müsait odaları ve toplam fiyatı görün.</p>
          <SearchForm initial={{ guests: Math.min(2, roomType.capacity) }} onSearch={handleSearch} compact />
        </aside>
      </div>

      <section className="reviews">
        <h2>Misafir yorumları</h2>
        {reviews.length === 0 && <p className="muted">Bu oda tipi için henüz yorum yapılmamış.</p>}
        {reviews.map((r) => (
          <article key={r.id} className="review">
            <div className="review-head">
              <strong>{r.guestDisplayName}</strong>
              <Stars value={r.rating} />
            </div>
            {r.comment && <p>{r.comment}</p>}
            <span className="muted small">Konaklama: {formatDate(r.stayDate)}</span>
          </article>
        ))}
      </section>
    </div>
  )
}
