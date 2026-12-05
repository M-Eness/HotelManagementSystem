import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { ROLE_LABELS, isStaff } from '../utils/roles'
import { HOTEL } from '../config/hotel'
import CurrencySelector from './CurrencySelector'
import HomeLink from './HomeLink'

/** Üst menü. Gösterilen bağlantılar giriş durumuna ve role göre değişir. */
export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)   // mobilde menü açık mı?

  // NavLink, aktif sayfadaysa "active" sınıfını kendisi ekler
  const linkClass = ({ isActive }) => 'nav-link' + (isActive ? ' active' : '')
  const close = () => setMenuOpen(false)
  const { pathname, hash } = useLocation()

  // "Otel" bağlantısı: zaten ana sayfadaysan sayfanın başına kay (aynı adrese tıklamak normalde bir şey yapmaz)
  const goHomeTop = () => {
    close()
    if (pathname === '/' && !hash) window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <HomeLink className="brand" onClick={close} aria-label={`${HOTEL.fullName} ana sayfa`}>
          <span className="brand-mark" aria-hidden="true">{HOTEL.name[0]}</span>
          <span className="brand-text">
            <span className="brand-name">{HOTEL.name.toUpperCase()}</span>
            <span className="brand-sub">{HOTEL.tagline}</span>
          </span>
        </HomeLink>

        <button
          type="button"
          className="menu-toggle"
          aria-label="Menüyü aç/kapat"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          ☰
        </button>

        <nav className={'nav-links' + (menuOpen ? ' open' : '')}>
          <NavLink to="/" end className={linkClass} onClick={goHomeTop}>
            Otel
          </NavLink>

          <NavLink to="/odalar" className={linkClass} onClick={close}>
            Odalar ve Süitler
          </NavLink>

          {/* Koşullu render: && sağdaki JSX'i sadece koşul doğruysa çizer */}
          {isAuthenticated && !isStaff(user) && (
            <NavLink to="/rezervasyonlarim" className={linkClass} onClick={close}>
              Rezervasyonlarım
            </NavLink>
          )}
          {/* Menü role göre değişir. Asıl yetki kontrolü yine backend'dedir. */}
          {isStaff(user) && (
            <NavLink to="/resepsiyon" className={linkClass} onClick={close}>
              Resepsiyon
            </NavLink>
          )}
          {user?.role === 'ADMIN' && (
            <NavLink to="/yonetim" className={linkClass} onClick={close}>
              Yönetim
            </NavLink>
          )}
          {isAuthenticated && (
            <NavLink to="/hesabim" className={linkClass} onClick={close}>
              Hesabım
            </NavLink>
          )}

          <CurrencySelector />

          <div className="nav-auth">
            {isAuthenticated ? (
              <>
                <span className="nav-user">
                  {user.fullName}
                  <small>{ROLE_LABELS[user.role]}</small>
                </span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => { close(); logout() }}>
                  Çıkış
                </button>
              </>
            ) : (
              <>
                <NavLink to="/giris" className={linkClass} onClick={close}>
                  Giriş yap
                </NavLink>
                <Link to="/odalar" className="btn btn-primary btn-sm" onClick={close}>
                  Rezervasyon yap
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}
