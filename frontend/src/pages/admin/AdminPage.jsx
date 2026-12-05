import { useCallback, useState } from 'react'
import Alert from '../../components/Alert'
import Tabs from '../../components/Tabs'
import ExtrasAdmin from './ExtrasAdmin'
import ReviewsAdmin from './ReviewsAdmin'
import RoomsAdmin from './RoomsAdmin'
import RoomTypesAdmin from './RoomTypesAdmin'
import UsersAdmin from './UsersAdmin'

/** Yönetici paneli: oda tipi, oda ve ek hizmet CRUD'u + yorum moderasyonu. */
export default function AdminPage() {
  const [notice, setNotice] = useState(null)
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
          <h1>Yönetim</h1>
          <p className="muted">Oda tipleri, odalar, ek hizmetler, yorumlar ve kullanıcılar</p>
        </div>
      </div>

      {notice && (
        <div className="notice">
          <Alert type={notice.type}>{notice.text}</Alert>
          <button type="button" className="icon-btn" onClick={() => setNotice(null)} aria-label="Mesajı kapat">✕</button>
        </div>
      )}

      <Tabs
        tabs={[
          { id: 'oda-tipleri', label: 'Oda tipleri', render: () => <RoomTypesAdmin notify={notify} /> },
          { id: 'odalar', label: 'Odalar', render: () => <RoomsAdmin notify={notify} /> },
          { id: 'hizmetler', label: 'Ek hizmetler', render: () => <ExtrasAdmin notify={notify} /> },
          { id: 'yorumlar', label: 'Yorumlar', render: () => <ReviewsAdmin notify={notify} /> },
          { id: 'kullanicilar', label: 'Kullanıcılar', render: () => <UsersAdmin notify={notify} /> },
        ]}
      />
    </div>
  )
}
