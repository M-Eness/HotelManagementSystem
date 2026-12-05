import { useEffect, useState } from 'react'
import { fetchMe } from '../api/authApi'
import { getErrorMessage, getFieldErrors } from '../api/client'
import { changePassword, updateProfile } from '../api/profileApi'
import Alert from '../components/Alert'
import FormField from '../components/FormField'
import Spinner from '../components/Spinner'
import { useAuth } from '../context/AuthContext'
import { ROLE_LABELS } from '../utils/roles'

/** Hesabım: bilgileri görüntüleme/düzenleme ve şifre değiştirme. */
export default function ProfilePage() {
  const [me, setMe] = useState(null)
  const [error, setError] = useState('')

  // Güncel bilgileri sunucudan çek (localStorage'daki kopya eski olabilir)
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
        <>
          <dl className="details">
            <dt>E-posta</dt><dd>{me.email}</dd>
            <dt>Hesap türü</dt><dd>{ROLE_LABELS[me.role]}</dd>
          </dl>
          {/* NOT: Buraya key={me.fullName} gibi bir değer verilmemeli. Kayıttan sonra key değişir, React formu
              sıfırdan oluşturur ve "güncellendi" mesajını tutan state kaybolur. Form zaten güncel değerleri gösterir. */}
          <ProfileForm me={me} onSaved={setMe} />
          <PasswordForm />
        </>
      )}
    </div>
  )
}

function ProfileForm({ me, onSaved }) {
  const { updateUser } = useAuth()
  const [form, setForm] = useState({ fullName: me.fullName, phone: me.phone ?? '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [message, setMessage] = useState(null)
  const [saving, setSaving] = useState(false)

  const changed = form.fullName !== me.fullName || form.phone !== (me.phone ?? '')
  const set = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setMessage(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFieldErrors({})
    try {
      const updated = await updateProfile({ fullName: form.fullName.trim(), phone: form.phone.trim() })
      updateUser(updated)   // Navbar'daki ad da hemen değişsin (AuthContext)
      onSaved(updated)
      setMessage({ type: 'success', text: 'Bilgileriniz güncellendi.' })
    } catch (err) {
      setFieldErrors(getFieldErrors(err))
      setMessage({ type: 'error', text: getErrorMessage(err) })
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="form-card">
      <h2>Kişisel bilgiler</h2>
      <form onSubmit={handleSubmit} noValidate>
        <FormField label="Ad soyad" name="fullName" autoComplete="name" value={form.fullName}
                   onChange={set} error={fieldErrors.fullName} required />
        <FormField label="Telefon" name="phone" type="tel" autoComplete="tel" placeholder="05XX XXX XX XX"
                   value={form.phone} onChange={set} error={fieldErrors.phone} hint="İsteğe bağlı" />
        <Alert type={message?.type}>{message?.text}</Alert>
        <button type="submit" className="btn btn-primary" disabled={saving || !changed}>
          {saving ? 'Kaydediliyor...' : 'Kaydet'}
        </button>
      </form>
    </section>
  )
}

const EMPTY_PW = { currentPassword: '', newPassword: '', confirm: '' }

function PasswordForm() {
  const [form, setForm] = useState(EMPTY_PW)
  const [fieldErrors, setFieldErrors] = useState({})
  const [message, setMessage] = useState(null)
  const [saving, setSaving] = useState(false)

  const set = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setMessage(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFieldErrors({})
    if (form.newPassword !== form.confirm) {
      setFieldErrors({ confirm: 'Şifreler eşleşmiyor.' })
      return
    }
    setSaving(true)
    try {
      await changePassword(form.currentPassword, form.newPassword)
      setForm(EMPTY_PW)
      setMessage({ type: 'success', text: 'Şifreniz değiştirildi.' })
    } catch (err) {
      setFieldErrors(getFieldErrors(err))
      setMessage({ type: 'error', text: getErrorMessage(err) })
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="form-card">
      <h2>Şifre değiştir</h2>
      <form onSubmit={handleSubmit} noValidate>
        <FormField label="Mevcut şifre" name="currentPassword" type="password" autoComplete="current-password"
                   value={form.currentPassword} onChange={set} error={fieldErrors.currentPassword} required />
        <div className="form-row">
          <FormField label="Yeni şifre" name="newPassword" type="password" autoComplete="new-password"
                     value={form.newPassword} onChange={set} error={fieldErrors.newPassword} hint="En az 6 karakter" required />
          <FormField label="Yeni şifre (tekrar)" name="confirm" type="password" autoComplete="new-password"
                     value={form.confirm} onChange={set} error={fieldErrors.confirm} required />
        </div>
        <Alert type={message?.type}>{message?.text}</Alert>
        <button type="submit" className="btn btn-primary"
                disabled={saving || !form.currentPassword || !form.newPassword || !form.confirm}>
          {saving ? 'Değiştiriliyor...' : 'Şifreyi değiştir'}
        </button>
      </form>
    </section>
  )
}
