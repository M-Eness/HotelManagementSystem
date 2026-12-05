import { useEffect, useState } from 'react'
import { fetchMe } from '../api/authApi'
import { getErrorMessage } from '../api/client'
import Alert from '../components/Alert'
import Spinner from '../components/Spinner'
import { ROLE_LABELS } from '../utils/roles'

/** Korumalı sayfa örneği: bilgileri token ile GET /api/auth/me'den çeker. */
export default function ProfilePage() {
  const [me, setMe] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchMe()
      .then((data) => !cancelled && setMe(data))
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="container page narrow">
      <h1>Hesabım</h1>
      <Alert>{error}</Alert>
      {!me && !error && <Spinner />}
      {me && (
        <dl className="details">
          <dt>Ad soyad</dt><dd>{me.fullName}</dd>
          <dt>E-posta</dt><dd>{me.email}</dd>
          <dt>Telefon</dt><dd>{me.phone ?? '—'}</dd>
          <dt>Hesap türü</dt><dd>{ROLE_LABELS[me.role]}</dd>
        </dl>
      )}
    </div>
  )
}
