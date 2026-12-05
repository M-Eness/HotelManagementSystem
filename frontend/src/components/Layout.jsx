import { Outlet } from 'react-router'
import Navbar from './Navbar'

/**
 * Tüm sayfaların ortak iskeleti: üstte menü, ortada sayfa, altta alt bilgi.
 * <Outlet /> -> o an eşleşen alt rotanın (sayfanın) çizileceği yer.
 */
export default function Layout() {
  return (
    <div className="app">
      <Navbar />
      <main className="main">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="container">
          Otel Rezervasyon Sistemi · Fiyatlar TL, döviz kurları Frankfurter API
        </div>
      </footer>
    </div>
  )
}
