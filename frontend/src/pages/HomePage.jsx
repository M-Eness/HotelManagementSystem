import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { getErrorMessage } from '../api/client'
import { getRoomTypes } from '../api/roomsApi'
import Alert from '../components/Alert'
import RoomTypeCard from '../components/RoomTypeCard'
import SearchForm from '../components/SearchForm'
import Spinner from '../components/Spinner'
import { useAuth } from '../context/AuthContext'

export default function HomePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [roomTypes, setRoomTypes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Sayfa açılınca oda tiplerini API'den çek (GET /api/room-types, herkese açık)
  useEffect(() => {
    let cancelled = false
    getRoomTypes()
      .then((data) => !cancelled && setRoomTypes(data))
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [])

  // Arama -> odalar sayfasına parametrelerle git
  const handleSearch = ({ checkIn, checkOut, guests }) =>
    navigate(`/odalar?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`)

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
          <div className="hero-search">
            <SearchForm onSearch={handleSearch} />
          </div>
        </div>
      </section>

      <section className="container page">
        <div className="section-head">
          <h2>Oda tiplerimiz</h2>
          <p className="muted">Fiyatlar gecelik ve KDV dahildir.</p>
        </div>

        {loading && <Spinner label="Odalar yükleniyor..." />}
        <Alert>{error}</Alert>

        {/* Listeyi JSX'e çevirme: map ile her oda tipi için bir kart; key React'in öğeleri ayırt etmesi için şart */}
        <div className="card-grid">
          {roomTypes.map((rt) => (
            <RoomTypeCard key={rt.id} roomType={rt} />
          ))}
        </div>
      </section>
    </>
  )
}
