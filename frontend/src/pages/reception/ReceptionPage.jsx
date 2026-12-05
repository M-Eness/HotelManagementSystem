import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../../api/client'
import * as api from '../../api/receptionApi'
import Alert from '../../components/Alert'
import RoomStatusBadge from '../../components/RoomStatusBadge'
import Spinner from '../../components/Spinner'
import Tabs from '../../components/Tabs'
import { formatDate } from '../../utils/format'
import { MANUAL_ROOM_STATUSES, RESERVATION_STATUS, ROOM_STATUS } from '../../utils/status'
import ReservationTable from './ReservationTable'

/** Resepsiyon paneli: Bugün / Rezervasyonlar / Odalar sekmeleri. */
export default function ReceptionPage() {
  // Sayfa seviyesinde tek bir bildirim alanı; alt bileşenler notify() ile mesaj gönderir
  const [notice, setNotice] = useState(null)   // { type: 'success' | 'error', text }
  // Mesaj sayfanın üstünde gösteriliyor; kullanıcı aşağıdaki tabloda işlem yaptıysa mesajı görmeyebilir.
  // Bu yüzden her bildirimde sayfanın başına (mesaja) kayıyoruz.
  const notify = useCallback((type, text) => {
    setNotice({ type, text })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return (
    <div className="container page wide">
      <div className="page-head">
        <div>
          <h1>Resepsiyon</h1>
          <p className="muted">Giriş-çıkış işlemleri, ek hizmetler ve oda durumları</p>
        </div>
        {/* Thymeleaf ile sunucuda oluşturulan yazdırılabilir pano (ayrı personel girişi ister) */}
        <a className="btn btn-ghost" href="/reception/board" target="_blank" rel="noreferrer">
          Yazdırılabilir pano ↗
        </a>
      </div>

      {notice && (
        <div className="notice">
          <Alert type={notice.type}>{notice.text}</Alert>
          <button type="button" className="icon-btn" onClick={() => setNotice(null)} aria-label="Mesajı kapat">✕</button>
        </div>
      )}

      <Tabs
        tabs={[
          { id: 'bugun', label: 'Bugün', render: () => <TodayTab notify={notify} /> },
          { id: 'rezervasyonlar', label: 'Rezervasyonlar', render: () => <ReservationsTab notify={notify} /> },
          { id: 'odalar', label: 'Odalar', render: () => <RoomsTab notify={notify} /> },
        ]}
      />
    </div>
  )
}

/** Günlük özet: gelecekler, çıkacaklar, oteldekiler (backend: ReceptionService.dashboard) */
function TodayTab({ notify }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(
    () => api.getDashboard().then(setData).catch((err) => setError(getErrorMessage(err))),
    [],
  )
  useEffect(() => {
    load()
  }, [load])

  if (error) return <Alert>{error}</Alert>
  if (!data) return <Spinner />

  const c = data.roomStatusCounts
  return (
    <>
      <p className="muted">{formatDate(data.date)}</p>
      <div className="kpi-grid">
        <div className="kpi">
          <span>Doluluk</span>
          <strong>%{data.occupancyPercent}</strong>
          <div className="bar"><span style={{ width: `${data.occupancyPercent}%` }} /></div>
        </div>
        <div className="kpi"><span>Beklenen giriş</span><strong>{data.arrivals.length}</strong></div>
        <div className="kpi"><span>Beklenen çıkış</span><strong>{data.departures.length}</strong></div>
        <div className="kpi"><span>Oteldeki misafir</span><strong>{data.inHouse.length}</strong></div>
        <div className="kpi">
          <span>Odalar ({data.totalRooms})</span>
          <div className="kpi-chips">
            {Object.keys(ROOM_STATUS).map((s) => (
              <span key={s} className="kpi-chip">{ROOM_STATUS[s].label}: <b>{c[s] ?? 0}</b></span>
            ))}
          </div>
        </div>
      </div>

      <section className="panel-section">
        <h2>Beklenen girişler</h2>
        <ReservationTable reservations={data.arrivals} emptyText="Bugün beklenen giriş yok." onChanged={load} notify={notify} />
      </section>
      <section className="panel-section">
        <h2>Beklenen çıkışlar</h2>
        <ReservationTable reservations={data.departures} emptyText="Bugün beklenen çıkış yok." onChanged={load} notify={notify} />
      </section>
      <section className="panel-section">
        <h2>Otelde konaklayanlar</h2>
        <ReservationTable reservations={data.inHouse} emptyText="Şu an otelde misafir yok." onChanged={load} notify={notify} />
      </section>
    </>
  )
}

/** Tüm rezervasyonlar: durum filtresi (sunucuda) + metin araması (tarayıcıda) */
function ReservationsTab({ notify }) {
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const [result, setResult] = useState({ status: null, list: [], error: '' })
  const loading = result.status !== status

  const load = useCallback(
    () =>
      api.getReservations(status)
        .then((list) => setResult({ status, list, error: '' }))
        .catch((err) => setResult({ status, list: [], error: getErrorMessage(err) })),
    [status],
  )
  useEffect(() => {
    load()
  }, [load])

  // Arama kutusu: ad, e-posta, oda numarası veya rezervasyon numarasında geçen kayıtlar
  const q = query.trim().toLocaleLowerCase('tr')
  const filtered = q
    ? result.list.filter((r) =>
        [r.guestName, r.guestEmail, r.roomNumber, `#${r.id}`].some((v) => v?.toLocaleLowerCase('tr').includes(q)))
    : result.list

  return (
    <>
      <div className="toolbar">
        <div className="field">
          <label htmlFor="res-status">Durum</label>
          <select id="res-status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Tümü</option>
            {Object.entries(RESERVATION_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
        <div className="field grow">
          <label htmlFor="res-q">Ara</label>
          <input id="res-q" type="search" placeholder="Misafir adı, e-posta, oda no veya #numara"
                 value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>
      {loading ? <Spinner /> : (
        <>
          <Alert>{result.error}</Alert>
          <p className="muted small">{filtered.length} rezervasyon</p>
          <ReservationTable reservations={filtered} emptyText="Kayıt bulunamadı." onChanged={load} notify={notify} />
        </>
      )}
    </>
  )
}

/** Oda durumları: temizlik bitti, bakıma al vb. */
function RoomsTab({ notify }) {
  const [rooms, setRooms] = useState(null)
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(
    () => api.getRooms().then(setRooms).catch((err) => notify('error', getErrorMessage(err))),
    [notify],
  )
  useEffect(() => {
    load()
  }, [load])

  const change = async (room, status) => {
    setBusyId(room.id)
    try {
      const updated = await api.setRoomStatus(room.id, status)
      setRooms((list) => list.map((r) => (r.id === updated.id ? updated : r)))
      notify('success', `Oda ${updated.roomNumber}: ${ROOM_STATUS[updated.status].label}`)
    } catch (err) {
      notify('error', getErrorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  if (!rooms) return <Spinner />
  return (
    <div className="room-grid">
      {rooms.map((room) => (
        <div key={room.id} className={`room-tile tile-${room.status}`}>
          <div className="room-tile-head">
            <strong>{room.roomNumber}</strong>
            <RoomStatusBadge status={room.status} />
          </div>
          <span className="muted small">{room.roomTypeName} · {room.floor}. kat</span>
          {room.status === 'OCCUPIED' ? (
            <span className="muted small">Misafir çıkış yapınca değişir</span>
          ) : (
            <select value={room.status} disabled={busyId === room.id} aria-label={`Oda ${room.roomNumber} durumu`}
                    onChange={(e) => change(room, e.target.value)}>
              {MANUAL_ROOM_STATUSES.map((s) => <option key={s} value={s}>{ROOM_STATUS[s].label}</option>)}
            </select>
          )}
        </div>
      ))}
    </div>
  )
}
