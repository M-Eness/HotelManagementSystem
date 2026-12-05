import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import * as authApi from '../api/authApi'
import { authStorage, setUnauthorizedHandler } from '../api/client'

/**
 * Context: bir veriyi bileşen ağacının her yerine "props" ile tek tek taşımadan dağıtmanın yolu.
 * Giriş yapan kullanıcı Navbar'da, korumalı sayfalarda, rezervasyon formunda... her yerde lazım.
 * Provider veriyi sağlar, alt bileşenler useAuth() ile okur.
 */
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // useState(() => ...): başlangıç değeri sadece ilk render'da hesaplanır (localStorage'dan oku)
  const [user, setUser] = useState(() => authStorage.load()?.user ?? null)
  // Kayıtlı token varsa, sunucuda hâlâ geçerli mi diye kontrol edene kadar "başlatılıyor" durumundayız
  const [initializing, setInitializing] = useState(() => Boolean(authStorage.load()?.token))
  const navigate = useNavigate()

  const clearSession = useCallback(() => {
    authStorage.clear()
    setUser(null)
  }, [])

  /**
   * useEffect: render'dan SONRA çalışan yan etki (API çağrısı, abonelik...).
   * Bağımlılık dizisi [] ise sadece bileşen ilk kez ekrana geldiğinde bir kez çalışır.
   * Burada: sayfa açılınca kayıtlı token'ı /api/auth/me ile doğrula.
   */
  useEffect(() => {
    const saved = authStorage.load()
    if (!saved?.token) return

    let cancelled = false   // bileşen bu arada kaldırılırsa state güncellemesini atla
    authApi
      .fetchMe()
      .then((freshUser) => {
        if (cancelled) return
        authStorage.save(saved.token, freshUser)   // rol vb. değişmişse güncel bilgiyi sakla
        setUser(freshUser)
      })
      .catch(() => {
        if (!cancelled) clearSession()             // token geçersiz/süresi dolmuş
      })
      .finally(() => {
        if (!cancelled) setInitializing(false)
      })

    return () => {
      cancelled = true   // temizlik fonksiyonu: bileşen kaldırılırken çalışır
    }
  }, [clearSession])

  // Herhangi bir API çağrısı 401 alırsa (token süresi doldu): oturumu kapat, login'e gönder
  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession()
      navigate('/giris', { replace: true, state: { expired: true } })
    })
    return () => setUnauthorizedHandler(null)
  }, [clearSession, navigate])

  const login = useCallback(async (email, password) => {
    const res = await authApi.login(email, password)
    authStorage.save(res.token, res.user)
    setUser(res.user)
    return res.user
  }, [])

  const register = useCallback(async (form) => {
    const res = await authApi.register(form)
    authStorage.save(res.token, res.user)
    setUser(res.user)
    return res.user
  }, [])

  /** Profil güncellenince (ad, telefon) Navbar vb. her yerde yeni bilgilerin görünmesi için */
  const updateUser = useCallback((updated) => {
    const saved = authStorage.load()
    if (saved?.token) authStorage.save(saved.token, updated)
    setUser(updated)
  }, [])

  const logout = useCallback(() => {
    clearSession()
    navigate('/', { replace: true })
  }, [clearSession, navigate])

  /**
   * useMemo: value nesnesini sadece içindeki değerler değişince yeniden oluştur.
   * Aksi hâlde her render'da yeni nesne oluşur ve context'i kullanan TÜM bileşenler gereksiz yere yeniden çizilir.
   */
  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      initializing,
      login,
      register,
      logout,
      updateUser,
    }),
    [user, initializing, login, register, logout, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/** Özel hook: bileşenlerde const { user, login } = useAuth() şeklinde kullanılır. */
// Hook'u context ile aynı dosyada tutmak yaygın bir desendir; sadece geliştirmedeki hızlı yenilemeyi etkiler.
// oxlint-disable-next-line react/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth, AuthProvider içinde kullanılmalıdır.')
  }
  return ctx
}
