import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext'
import Spinner from './Spinner'

/**
 * Korumalı rota: içindeki sayfalar sadece giriş yapmış (ve istenirse belirli roldeki) kullanıcılara açılır.
 *   <Route element={<ProtectedRoute roles={['ADMIN']} />}> ... </Route>
 *
 * NOT: Bu sadece kullanıcı deneyimi içindir. Asıl güvenlik backend'dedir (Spring Security);
 * biri bu kontrolü tarayıcıda atlatsa bile API 401/403 döndürür.
 */
export default function ProtectedRoute({ roles }) {
  const { user, initializing } = useAuth()
  const location = useLocation()

  if (initializing) {
    return <Spinner label="Oturum kontrol ediliyor..." />
  }

  if (!user) {
    // Girişten sonra kullanıcıyı geldiği sayfaya geri götürmek için adresi state ile taşı
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="container page">
        <div className="empty-state">
          <h1>Erişim yok</h1>
          <p>Bu sayfayı görüntüleme yetkiniz bulunmuyor.</p>
        </div>
      </div>
    )
  }

  return <Outlet />
}
