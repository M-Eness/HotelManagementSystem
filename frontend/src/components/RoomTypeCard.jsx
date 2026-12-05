import { Link } from 'react-router'
import Price from './Price'

/**
 * Oda tipi kartı. availability verilirse (arama sonucu) boş oda sayısı, toplam fiyat
 * ve "Rezervasyon yap" butonu gösterilir; verilmezse gecelik fiyat ve detay bağlantısı.
 */
export default function RoomTypeCard({ roomType, availability, bookingLink }) {
  const rt = roomType
  const soldOut = availability && availability.availableRooms === 0

  return (
    <article className={'room-card' + (soldOut ? ' sold-out' : '')}>
      <Link to={`/odalar/${rt.id}`} className="room-card-image">
        {rt.imageUrl ? (
          <img src={rt.imageUrl} alt={rt.name} loading="lazy" />
        ) : (
          <div className="room-card-placeholder" aria-hidden="true">🏨</div>
        )}
      </Link>
      <div className="room-card-body">
        <div className="room-card-title">
          <h3><Link to={`/odalar/${rt.id}`}>{rt.name}</Link></h3>
          {rt.averageRating != null && <span className="rating">★ {rt.averageRating.toFixed(1)}</span>}
        </div>
        <p className="muted">{rt.description}</p>

        <div className="room-card-meta">
          <span>En fazla {rt.capacity} kişi</span>
          <span><Price amount={rt.pricePerNight} /> <small>/ gece</small></span>
        </div>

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
                      ? `Son ${availability.availableRooms} oda!`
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
