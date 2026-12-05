import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { getErrorMessage } from '../api/client'
import { getRoomTypeReviews, getRoomTypes } from '../api/roomsApi'
import Alert from '../components/Alert'
import Lightbox from '../components/Lightbox'
import RoomTypeCard from '../components/RoomTypeCard'
import SearchForm from '../components/SearchForm'
import Spinner from '../components/Spinner'
import Stars from '../components/Stars'
import { FACILITIES, HIGHLIGHTS, HOTEL } from '../config/hotel'
import { useAuth } from '../context/AuthContext'
import useReveal from '../hooks/useReveal'

export default function HomePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [roomTypes, setRoomTypes] = useState([])
  const [featuredReview, setFeaturedReview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [facilityIndex, setFacilityIndex] = useState(null)   // açık olan olanak görseli (null: kapalı)

  // Her bölüm kendi ref'i ile kaydırınca belirir
  const introRef = useReveal()
  const roomsRef = useReveal()
  const facilitiesRef = useReveal()
  const locationRef = useReveal()

  useEffect(() => {
    let cancelled = false
    getRoomTypes()
      .then(async (types) => {
        if (cancelled) return
        setRoomTypes(types)
        // Öne çıkan yorum: tüm oda tiplerinin yorumlarından en yüksek puanlı ve en yeni olan
        const lists = await Promise.all(types.map((t) => getRoomTypeReviews(t.id).catch(() => [])))
        const best = lists.flat().filter((r) => r.rating >= 4 && r.comment).sort((a, b) => b.rating - a.rating)[0]
        if (!cancelled && best) setFeaturedReview(best)
      })
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [])

  const handleSearch = ({ checkIn, checkOut, guests }) =>
    navigate(`/odalar?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`)

  return (
    <>
      {/* ============ Hero ============ */}
      <section className="hero">
        <img className="hero-bg" src={HOTEL.heroImage} alt="Gün batımında İstanbul silueti" />
        <div className="container hero-inner">
          <p className="eyebrow">{user ? `Hoş geldiniz, ${user.fullName.split(' ')[0]}` : HOTEL.fullNameUpper}</p>
          <h1>{HOTEL.slogan}</h1>
          <p className="lead">Boğaz manzaralı odalar ve süitler, helal mutfak ve ayrı bölümlü hamam & spa ile İstanbul'da huzurlu bir konaklama.</p>
          <div className="hero-search">
            <SearchForm onSearch={handleSearch} submitLabel="Müsaitliği gör" />
          </div>
        </div>
      </section>

      {/* ============ Tanıtım ============ */}
      <section className="section">
        <div className="container reveal" ref={introRef}>
          <p className="eyebrow" style={{ textAlign: 'center' }}>Hoş geldiniz</p>
          <p className="statement">{HOTEL.intro}</p>
          <div className="highlights">
            {HIGHLIGHTS.map((h) => (
              <div key={h.label} className="highlight">
                <strong>{h.value}</strong>
                <span>{h.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Odalar ============ */}
      <section className="section section-alt">
        <div className="container reveal" ref={roomsRef}>
          <div className="section-head center">
            <p className="eyebrow">Konaklama</p>
            <h2>Odalar ve Süitler</h2>
            <p>Her biri kendi karakterine sahip, özenle tasarlanmış dört farklı konaklama seçeneği.</p>
          </div>
          {loading && <Spinner label="Odalar yükleniyor..." />}
          <Alert>{error}</Alert>
          <div className="card-grid">
            {roomTypes.map((rt) => <RoomTypeCard key={rt.id} roomType={rt} />)}
          </div>
          <p style={{ textAlign: 'center', marginTop: 40 }}>
            <Link to="/odalar" className="btn btn-ghost">Tarihe göre müsaitlik ara</Link>
          </p>
        </div>
      </section>

      {/* ============ Olanaklar ============ */}
      <section className="section" id="olanaklar">
        <div className="container reveal" ref={facilitiesRef}>
          <div className="section-head center">
            <p className="eyebrow">Deneyim</p>
            <h2>Otel olanakları</h2>
            <p>Görsellere tıklayarak tam ekran gezebilirsiniz.</p>
          </div>
          <div className="facility-grid">
            {FACILITIES.map((f, i) => (
              <button key={f.title} type="button" className="facility" onClick={() => setFacilityIndex(i)}
                      aria-label={`${f.title} görselini büyüt`}>
                <img src={f.image.replace('w=1600', i === 0 ? 'w=1600' : 'w=900')} alt="" loading="lazy" />
                {/* Buton içinde başlık etiketi (h3) kullanılamaz; span ile biçimlendiriyoruz */}
                <span className="facility-caption">
                  <span className="facility-title">{f.title}</span>
                  <span className="facility-text">{f.text}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ============ Misafir yorumu ============ */}
      {featuredReview && (
        <section className="section section-dark">
          <div className="container quote">
            <Stars value={featuredReview.rating} />
            <blockquote>“{featuredReview.comment}”</blockquote>
            <cite>{featuredReview.guestDisplayName} · {featuredReview.roomTypeName}</cite>
          </div>
        </section>
      )}

      {/* ============ Konum ============ */}
      <section className="section">
        <div className="container location reveal" ref={locationRef}>
          <img src={HOTEL.locationImage} alt="Galata Kulesi ve İstanbul manzarası" loading="lazy" />
          <div>
            <p className="eyebrow">Konum</p>
            <h2 className="serif">Boğaz'ın kıyısında, şehrin merkezinde</h2>
            <p className="muted">
              Kuruçeşme sahilinde, Bebek ve Ortaköy'e birkaç dakika mesafedeki otelimizden tarihi yarımadaya
              özel teknemizle ulaşabilirsiniz.
            </p>
            <dl>
              <dt>Adres</dt><dd>{HOTEL.address}</dd>
              <dt>Telefon</dt><dd>{HOTEL.phone}</dd>
              <dt>Giriş / Çıkış</dt><dd>{HOTEL.checkInTime} / {HOTEL.checkOutTime}</dd>
              <dt>Mescit</dt><dd>{HOTEL.prayerRoom}</dd>
              <dt>Konsept</dt><dd>{HOTEL.conceptNote}</dd>
            </dl>
            <Link to="/odalar" className="btn btn-primary" style={{ marginTop: 28 }}>Rezervasyon yap</Link>
          </div>
        </div>
      </section>

      {facilityIndex != null && (
        <Lightbox
          images={FACILITIES.map((f) => f.image.replace('w=1600', 'w=2000'))}
          captions={FACILITIES}
          index={facilityIndex}
          onIndex={setFacilityIndex}
          onClose={() => setFacilityIndex(null)}
          title="Otel olanakları"
        />
      )}
    </>
  )
}
