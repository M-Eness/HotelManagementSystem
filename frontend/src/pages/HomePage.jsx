import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import client, { getErrorMessage } from '../api/client'
import Alert from '../components/Alert'
import Spinner from '../components/Spinner'
import { useAuth } from '../context/AuthContext'
import { formatTRY } from '../utils/format'

export default function HomePage() {
  const { user } = useAuth()
  const [roomTypes, setRoomTypes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Sayfa açılınca oda tiplerini API'den çek (GET /api/room-types, herkese açık)
  useEffect(() => {
    let cancelled = false
    client
      .get('/room-types')
      .then(({ data }) => !cancelled && setRoomTypes(data))
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <p className="eyebrow">{user ? `Hoş geldiniz, ${user.fullName.split(' ')[0]}` : 'Online rezervasyon'}</p>
          <h1>Konaklamanızı birkaç adımda planlayın</h1>
          <p className="lead">
            Oda tiplerini inceleyin, tarihlerinize göre müsaitliği anında görün ve rezervasyonunuzu oluşturun.
            Fiyatları dilediğiniz para biriminde görüntüleyin.
          </p>
          {!user && (
            <div className="hero-actions">
              <Link to="/register" className="btn btn-primary">Hesap oluştur</Link>
              <Link to="/login" className="btn btn-light">Giriş yap</Link>
            </div>
          )}
        </div>
      </section>

      <section className="container page">
        <div className="section-head">
          <h2>Oda tiplerimiz</h2>
          <p className="muted">Tüm fiyatlar gecelik ve KDV dahildir.</p>
        </div>

        {loading && <Spinner label="Odalar yükleniyor..." />}
        <Alert>{error}</Alert>

        {/* Listeyi JSX'e çevirme: map ile her oda tipi için bir kart; key React'in öğeleri ayırt etmesi için şart */}
        <div className="card-grid">
          {roomTypes.map((rt) => (
            <article key={rt.id} className="room-card">
              {rt.imageUrl ? (
                <img src={rt.imageUrl} alt={rt.name} loading="lazy" />
              ) : (
                <div className="room-card-placeholder" aria-hidden="true">🏨</div>
              )}
              <div className="room-card-body">
                <div className="room-card-title">
                  <h3>{rt.name}</h3>
                  {rt.averageRating != null && <span className="rating">★ {rt.averageRating.toFixed(1)}</span>}
                </div>
                <p className="muted">{rt.description}</p>
                <div className="room-card-meta">
                  <span>En fazla {rt.capacity} kişi</span>
                  <strong>{formatTRY(rt.pricePerNight)} <small>/ gece</small></strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
