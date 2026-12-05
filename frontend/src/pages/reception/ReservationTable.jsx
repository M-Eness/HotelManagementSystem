import { useState } from 'react'
import { getErrorMessage } from '../../api/client'
import * as api from '../../api/receptionApi'
import Price from '../../components/Price'
import RoomStatusBadge from '../../components/RoomStatusBadge'
import StatusBadge from '../../components/StatusBadge'
import { formatDate } from '../../utils/format'
import ExtrasModal from './ExtrasModal'
import InvoiceModal from './InvoiceModal'

/**
 * Resepsiyonun rezervasyon tablosu: check-in, check-out, ek hizmet ve iptal işlemleri.
 * İşlem bitince onChanged() ile üst bileşene "veriyi yenile" der, notify() ile mesaj gösterir.
 */
export default function ReservationTable({ reservations, emptyText, onChanged, notify }) {
  const [busyId, setBusyId] = useState(null)       // işlem süren satır (butonları kilitlemek için)
  const [extrasFor, setExtrasFor] = useState(null) // ek hizmet penceresi açık olan rezervasyon
  const [invoice, setInvoice] = useState(null)     // check-out sonrası gösterilecek fatura

  /** Ortak işlem çalıştırıcı: butonu kilitle, API'yi çağır, sonucu bildir, listeyi yenile */
  const run = async (r, action, successText) => {
    setBusyId(r.id)
    try {
      const updated = await action(r.id)
      notify('success', successText(updated))
      await onChanged()
      return updated
    } catch (err) {
      notify('error', getErrorMessage(err))
      return null
    } finally {
      setBusyId(null)
    }
  }

  const handleCheckIn = (r) =>
    run(r, api.checkIn, (u) => `#${u.id} ${u.guestName}: giriş yapıldı, oda ${u.roomNumber} dolu olarak işaretlendi.`)

  const handleCheckOut = async (r) => {
    if (!window.confirm(`${r.guestName} (#${r.id}) için çıkış yapılsın mı?`)) return
    const updated = await run(r, api.checkOut, (u) => `#${u.id} ${u.guestName}: çıkış yapıldı, oda ${u.roomNumber} temizliğe alındı.`)
    if (updated) setInvoice(updated)
  }

  /** Oda temizlendi: durumu Müsait yap; ardından check-in yapılabilir */
  const handleRoomReady = (r) =>
    run(r, () => api.setRoomStatus(r.roomId, 'AVAILABLE'), () => `Oda ${r.roomNumber} müsait olarak işaretlendi, check-in yapılabilir.`)

  const handleCancel = (r) => {
    if (!window.confirm(`#${r.id} numaralı rezervasyon iptal edilsin mi?`)) return
    run(r, api.cancelReservation, (u) => `#${u.id} numaralı rezervasyon iptal edildi.`)
  }

  // DİKKAT: Liste boşsa erken "return" yapmıyoruz. Check-out sonrası liste yenilenince misafir bu listeden
  // düşer ve liste boşalabilir; erken return olsaydı aşağıdaki fatura penceresi hiç çizilmezdi.
  return (
    <>
      {reservations.length === 0 ? (
        <p className="empty-row">{emptyText}</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>#</th><th>Misafir</th><th>Oda</th><th>Konaklama</th><th>Durum</th>
                <th className="num">Tutar</th><th className="actions-col">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((r) => {
                const open = r.status === 'CONFIRMED' || r.status === 'CHECKED_IN'
                const busy = busyId === r.id
                return (
                  <tr key={r.id}>
                    <td className="muted">#{r.id}</td>
                    <td>
                      <strong>{r.guestName}</strong>
                      <span className="sub">{r.guestPhone ?? r.guestEmail}</span>
                    </td>
                    <td>
                      {r.roomNumber}
                      <span className="sub">{r.roomTypeName}</span>
                      {/* Check-in bekleyen rezervasyonun odası müsait değilse resepsiyon butona basmadan görsün */}
                      {r.status === 'CONFIRMED' && r.roomStatus && r.roomStatus !== 'AVAILABLE' && (
                        <span className="room-warning"><RoomStatusBadge status={r.roomStatus} /></span>
                      )}
                    </td>
                    <td>
                      {formatDate(r.checkInDate)} → {formatDate(r.checkOutDate)}
                      <span className="sub">{r.nights} gece · {r.guestCount} kişi</span>
                    </td>
                    <td><StatusBadge status={r.status} /></td>
                    <td className="num">
                      <Price amount={r.grandTotal} />
                      {r.extras.length > 0 && <span className="sub">{r.extras.length} ek hizmet</span>}
                    </td>
                    <td className="actions-col">
                      <div className="row-actions">
                        {r.status === 'CONFIRMED' && r.roomStatus === 'CLEANING' && (
                          <button type="button" className="btn btn-ghost btn-xs" disabled={busy} onClick={() => handleRoomReady(r)}
                                  title="Oda temizlendiyse müsait olarak işaretle">
                            Temizlendi
                          </button>
                        )}
                        {r.status === 'CONFIRMED' && (
                          <button type="button" className="btn btn-primary btn-xs"
                                  disabled={busy || (r.roomStatus && r.roomStatus !== 'AVAILABLE')}
                                  title={r.roomStatus && r.roomStatus !== 'AVAILABLE' ? 'Oda müsait olmadan check-in yapılamaz' : undefined}
                                  onClick={() => handleCheckIn(r)}>
                            Check-in
                          </button>
                        )}
                        {r.status === 'CHECKED_IN' && (
                          <button type="button" className="btn btn-primary btn-xs" disabled={busy} onClick={() => handleCheckOut(r)}>
                            Check-out
                          </button>
                        )}
                        {open && (
                          <button type="button" className="btn btn-ghost btn-xs" disabled={busy} onClick={() => setExtrasFor(r)}>
                            Hizmetler
                          </button>
                        )}
                        {r.cancellable && (
                          <button type="button" className="btn btn-ghost btn-xs danger" disabled={busy} onClick={() => handleCancel(r)}>
                            İptal
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {extrasFor && (
        <ExtrasModal
          reservation={extrasFor}
          onClose={() => {
            setExtrasFor(null)
            onChanged()   // pencere kapanınca tutarlar güncellensin
          }}
        />
      )}
      {invoice && <InvoiceModal reservation={invoice} onClose={() => setInvoice(null)} />}
    </>
  )
}
