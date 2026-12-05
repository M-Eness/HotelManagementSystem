import * as api from '../../api/adminApi'
import { getErrorMessage } from '../../api/client'
import Alert from '../../components/Alert'
import Spinner from '../../components/Spinner'
import Stars from '../../components/Stars'
import useAsyncList from '../../hooks/useAsyncList'
import { formatDate } from '../../utils/format'

/** Yorum moderasyonu: uygunsuz yorumları silme. */
export default function ReviewsAdmin({ notify }) {
  const { items, error, loading, reload } = useAsyncList(api.listReviews)

  const handleDelete = async (r) => {
    if (!window.confirm(`${r.guestDisplayName} kullanıcısının yorumu silinsin mi?`)) return
    try {
      await api.deleteReview(r.id)
      notify('success', 'Yorum silindi.')
      reload()
    } catch (err) {
      notify('error', getErrorMessage(err))
    }
  }

  if (loading) return <Spinner />
  return (
    <>
      <Alert>{error}</Alert>
      {items.length === 0 && <p className="empty-row">Henüz yorum yok.</p>}
      <div className="review-admin-list">
        {items.map((r) => (
          <article key={r.id} className="review">
            <div className="review-head">
              <div>
                <strong>{r.guestDisplayName}</strong> <span className="muted small">· {r.roomTypeName} · Rez. #{r.reservationId}</span>
              </div>
              <Stars value={r.rating} />
            </div>
            <p>{r.comment || <span className="muted">(yorum metni yok)</span>}</p>
            <div className="review-foot">
              <span className="muted small">
                Konaklama: {formatDate(r.stayDate)}
                {r.editedAt && ` · düzenlendi ${new Date(r.editedAt).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' })}`}
              </span>
              <button type="button" className="btn btn-ghost btn-xs danger" onClick={() => handleDelete(r)}>Sil</button>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
