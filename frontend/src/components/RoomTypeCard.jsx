import { Link } from 'react-router'
import Carousel from './Carousel'
import Price from './Price'

/**
 * Oda tipi kartı: görsel kaydırıcı, kısa bilgiler ve fiyat.
 * availability verilirse (arama sonucu) boş oda sayısı, toplam fiyat ve "Rezervasyon yap" butonu da gösterilir.
 */
export default function RoomTypeCard({ roomType, availability, bookingLink }) {
  const rt = roomType
  const soldOut = availability && availability.availableRooms === 0
  const images = rt.gallery?.length ? rt.gallery : rt.imageUrl ? [rt.imageUrl] : []

  return (
    <article className={'room-card' + (soldOut ? ' sold-out' : '')}>
      <Carousel images={images} alt={rt.name} to={`/odalar/${rt.id}`} />
      <div className="room-card-body">
        <div className="room-card-title">
          <h3><Link to={`/odalar/${rt.id}`}>{rt.name}</Link></h3>
          {rt.averageRating != null && <span className="rating">★ {rt.averageRating.toFixed(1)}</span>}
        </div>
        <div className="room-card-facts">
          {rt.sizeSqm && <span>{rt.sizeSqm} m²</span>}
          <span>{rt.capacity} kişi</span>
          {rt.viewType && <span>{rt.viewType.split(',')[0]}</span>}
        </div>
        <p className="muted">{rt.description}</p>

        {!availability && (
          <div className="room-card-meta">
            <div>
              <span className="from">Gecelik</span>
              <Price amount={rt.pricePerNight} /> <small>/ gece</small>
            </div>
            <Link to={`/odalar/${rt.id}`} className="link-arrow">Keşfedin</Link>
          </div>
        )}

        {availability && (
          <div className="room-card-booking">
            {soldOut ? (
              <span className="badge badge-danger">Bu tarihlerde dolu</span>
            ) : (
              <>
                <div>
                  <div className="total-label">{availability.nights} gece toplam</div>
                  <Price amount={availability.totalPrice} showOriginal className="total" />
                  <div className="left">
                    {availability.availableRooms <= 2
                      ? `Son ${availability.availableRooms} oda`
                      : `${availability.availableRooms} oda müsait`}
                  </div>
                </div>
                <Link to={bookingLink} className="btn btn-primary btn-sm">Rezervasyon yap</Link>
              </>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
