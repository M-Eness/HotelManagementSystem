import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { getErrorMessage } from '../api/client'
import Alert from '../components/Alert'
import FormField from '../components/FormField'
import { HOTEL } from '../config/hotel'
import { useAuth } from '../context/AuthContext'
import { homePathFor } from '../utils/roles'

export default function LoginPage() {
  const { login, isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Kontrollü form: input değerleri React state'inde tutulur, ekrandaki değer = state
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Korumalı bir sayfadan yönlendirildiyse (ProtectedRoute state.from koyar) giriş sonrası oraya dönülür
  const from = location.state?.from
  const redirectTo = (role) => (from ? from.pathname + (from.search ?? '') : homePathFor(role))

  // Zaten giriş yapmışsa login sayfasını gösterme.
  // DİKKAT: Başarılı girişte setUser() bu bileşeni yeniden çizdirir ve bu satır handleSubmit'teki
  // navigate()'ten önce çalışabilir; bu yüzden ikisi de AYNI hedefi (redirectTo) kullanmalı.
  if (isAuthenticated) {
    return <Navigate to={redirectTo(user.role)} replace />
  }

  // Tek fonksiyonla tüm alanları güncelle: input'un name'i state'teki anahtarla aynı
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()   // tarayıcının sayfayı yeniden yüklemesini engelle
    setError('')
    setSubmitting(true)
    try {
      const loggedIn = await login(form.email.trim(), form.password)
      navigate(redirectTo(loggedIn.role), { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'Giriş yapılamadı.'))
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
            <p>Yeniden hoş geldiniz. Boğaz sizi bekliyor.</p>
          </div>
        </div>
        <div className="auth-card">
          <h1>Giriş yap</h1>
          <p className="muted">Rezervasyonlarınızı yönetmek için hesabınıza giriş yapın.</p>

          {location.state?.expired && <Alert type="warning">Oturumunuzun süresi doldu. Lütfen tekrar giriş yapın.</Alert>}
          <Alert>{error}</Alert>

          <form onSubmit={handleSubmit} noValidate>
            <FormField label="E-posta" name="email" type="email" autoComplete="username"
                       value={form.email} onChange={handleChange} required autoFocus />
            <FormField label="Şifre" name="password" type="password" autoComplete="current-password"
                       value={form.password} onChange={handleChange} required />
            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Giriş yapılıyor...' : 'Giriş yap'}
            </button>
          </form>

          <p className="auth-switch">
            Hesabınız yok mu? <Link to="/kayit">Kayıt olun</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
