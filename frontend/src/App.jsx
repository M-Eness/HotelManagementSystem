import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import ProfilePage from './pages/ProfilePage'
import RegisterPage from './pages/RegisterPage'

/**
 * Sayfa yönlendirmeleri (client-side routing): adres değişince sunucuya gidilmez,
 * React ilgili bileşeni çizer. Bu yüzden sayfa geçişleri anlıktır (SPA - Single Page Application).
 */
export default function App() {
  return (
    <Routes>
      {/* Layout içindeki tüm sayfalar ortak menüyü paylaşır */}
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />

        {/* Sadece giriş yapmış kullanıcılar */}
        <Route element={<ProtectedRoute />}>
          <Route path="hesabim" element={<ProfilePage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
