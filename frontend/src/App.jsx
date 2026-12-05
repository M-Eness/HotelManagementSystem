import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import BookingPage from './pages/BookingPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import MyReservationsPage from './pages/MyReservationsPage'
import NotFoundPage from './pages/NotFoundPage'
import ProfilePage from './pages/ProfilePage'
import RegisterPage from './pages/RegisterPage'
import RoomsPage from './pages/RoomsPage'
import RoomTypeDetailPage from './pages/RoomTypeDetailPage'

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
        <Route path="odalar" element={<RoomsPage />} />
        {/* :id -> dinamik parametre, sayfada useParams() ile okunur */}
        <Route path="odalar/:id" element={<RoomTypeDetailPage />} />

        {/* Sadece giriş yapmış kullanıcılar */}
        <Route element={<ProtectedRoute />}>
          <Route path="hesabim" element={<ProfilePage />} />
          <Route path="rezervasyon" element={<BookingPage />} />
          <Route path="rezervasyonlarim" element={<MyReservationsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
