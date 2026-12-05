import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { getErrorMessage, getFieldErrors } from '../api/client'
import Alert from '../components/Alert'
import FormField from '../components/FormField'
import { HOTEL } from '../config/hotel'
import { useAuth } from '../context/AuthContext'

const EMPTY_FORM = { fullName: '', email: '', phone: '', password: '', passwordConfirm: '' }

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY_FORM)
  const [fieldErrors, setFieldErrors] = useState({})   // { email: "...", password: "..." }
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    // Kullanıcı alanı düzeltmeye başlayınca o alanın hata mesajını kaldır
    if (fieldErrors[e.target.name]) {
      setFieldErrors({ ...fieldErrors, [e.target.name]: undefined })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // İstemci tarafı kontrol: sadece kullanıcı deneyimi için. Asıl doğrulama backend'de (@Valid).
    if (form.password !== form.passwordConfirm) {
      setFieldErrors({ passwordConfirm: 'Şifreler eşleşmiyor.' })
      return
    }

    setSubmitting(true)
    try {
      // passwordConfirm backend'e gönderilmez
      const { passwordConfirm: _ignored, ...payload } = form
      await register({ ...payload, fullName: payload.fullName.trim(), email: payload.email.trim() })
      navigate('/', { replace: true })
    } catch (err) {
      setFieldErrors(getFieldErrors(err))     // backend'in alan bazlı hataları (400)
      setError(getErrorMessage(err, 'Kayıt oluşturulamadı.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container auth-page">
      <div className="auth-shell">
        <div className="auth-visual" aria-hidden="true">
          <img src={HOTEL.authImage} alt="" />
          <div className="auth-visual-text">
            <p className="eyebrow">{HOTEL.fullNameUpper}</p>
            <p>Lazuli ailesine katılın; rezervasyonlarınızı tek yerden yönetin.</p>
          </div>
        </div>
        <div className="auth-card">
          <h1>Hesap oluştur</h1>
          <p className="muted">Rezervasyon yapmak ve konaklamalarınızı yorumlamak için kaydolun.</p>

          <Alert>{error}</Alert>

          <form onSubmit={handleSubmit} noValidate>
            <FormField label="Ad soyad" name="fullName" autoComplete="name"
                       value={form.fullName} onChange={handleChange} error={fieldErrors.fullName} required />
            <FormField label="E-posta" name="email" type="email" autoComplete="email"
                       value={form.email} onChange={handleChange} error={fieldErrors.email} required />
            <FormField label="Telefon" name="phone" type="tel" autoComplete="tel" placeholder="05XX XXX XX XX"
                       value={form.phone} onChange={handleChange} error={fieldErrors.phone} hint="İsteğe bağlı" />
            <FormField label="Şifre" name="password" type="password" autoComplete="new-password"
                       value={form.password} onChange={handleChange} error={fieldErrors.password}
                       hint="En az 6 karakter" required />
            <FormField label="Şifre (tekrar)" name="passwordConfirm" type="password" autoComplete="new-password"
                       value={form.passwordConfirm} onChange={handleChange} error={fieldErrors.passwordConfirm} required />
            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Kaydediliyor...' : 'Kayıt ol'}
            </button>
          </form>

          <p className="auth-switch">
            Zaten hesabınız var mı? <Link to="/giris">Giriş yapın</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
