import { Link, Outlet } from 'react-router'
import { HOTEL } from '../config/hotel'
import HomeLink from './HomeLink'
import Navbar from './Navbar'
import ScrollManager from './ScrollManager'

// Render sırasında new Date() çağırmak bileşeni "saf olmayan" yapar; yılı modül yüklenirken bir kez hesapla
const YEAR = new Date().getFullYear()

/**
 * Tüm sayfaların ortak iskeleti: üstte menü, ortada sayfa, altta alt bilgi.
 * <Outlet /> -> o an eşleşen alt rotanın (sayfanın) çizileceği yer.
 */
export default function Layout() {
  return (
    <div className="app">
      <ScrollManager />
      <Navbar />
      <main className="main">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <HomeLink className="brand-text footer-brand" aria-label={`${HOTEL.fullName} ana sayfa`}>
                <span className="brand-name">{HOTEL.name.toUpperCase()}</span>
                <span className="brand-sub">{HOTEL.tagline}</span>
              </HomeLink>
              <p style={{ marginTop: 16, maxWidth: 360 }}>{HOTEL.slogan}</p>
            </div>
            <div>
              <h4>İletişim</h4>
              <ul>
                <li>{HOTEL.address}</li>
                <li><a href={`tel:${HOTEL.phone.replaceAll(' ', '')}`}>{HOTEL.phone}</a></li>
                <li><a href={`mailto:${HOTEL.email}`}>{HOTEL.email}</a></li>
              </ul>
            </div>
            <div>
              <h4>Keşfedin</h4>
              <ul>
                <li><Link to="/odalar">Odalar ve Süitler</Link></li>
                <li><Link to="/#olanaklar">Otel olanakları</Link></li>
                <li><Link to="/rezervasyonlarim">Rezervasyonlarım</Link></li>
                <li><Link to="/giris">Misafir girişi</Link></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {YEAR} {HOTEL.fullName}. Tüm hakları saklıdır.</span>
            <span>Giriş {HOTEL.checkInTime} · Çıkış {HOTEL.checkOutTime} · Fiyatlar TL, döviz kurları Frankfurter API</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
