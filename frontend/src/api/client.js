import axios from 'axios'

/**
 * Tüm API istekleri bu axios örneği üzerinden yapılır.
 * baseURL göreli ('/api'): geliştirmede Vite proxy'si 8080'e aktarır,
 * yayında React ve API aynı sunucudan geldiği için doğrudan çalışır.
 */
const client = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

const STORAGE_KEY = 'hotel.auth'

/** Oturum bilgisi (token + kullanıcı) tarayıcının localStorage'ında saklanır; sayfa yenilense de kalır. */
export const authStorage = {
  load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY))
    } catch {
      return null
    }
  },
  save(token, user) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }))
  },
  clear() {
    localStorage.removeItem(STORAGE_KEY)
  },
}

/**
 * İSTEK interceptor'ı: her istek gönderilmeden ÖNCE çalışır.
 * Token varsa "Authorization: Bearer <token>" başlığını otomatik ekler;
 * böylece her API çağrısında elle token eklemek gerekmez.
 */
client.interceptors.request.use((config) => {
  const token = authStorage.load()?.token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

/** 401 geldiğinde ne yapılacağını AuthContext belirler (oturumu kapat, login'e yönlendir). */
let unauthorizedHandler = null
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

/**
 * CEVAP interceptor'ı: her cevap bileşene ulaşmadan ÖNCE çalışır.
 * Token'lı bir istek 401 aldıysa token süresi dolmuş/geçersizdir -> oturumu kapat.
 */
client.interceptors.response.use(
  (response) => response,
  (error) => {
    const hadToken = Boolean(error.config?.headers?.Authorization)
    if (error.response?.status === 401 && hadToken && unauthorizedHandler) {
      unauthorizedHandler()
    }
    return Promise.reject(error)
  },
)

/** Backend'in ApiError formatından kullanıcıya gösterilecek mesajı çıkarır. */
export function getErrorMessage(error, fallback = 'Beklenmeyen bir hata oluştu.') {
  if (error?.response?.data?.message) return error.response.data.message
  if (error?.code === 'ECONNABORTED') return 'Sunucu zamanında yanıt vermedi. Lütfen tekrar deneyin.'
  if (!error?.response) return 'Sunucuya ulaşılamıyor. İnternet bağlantınızı kontrol edin.'
  // 502/503/504: sunucu kapalı veya geçici olarak yanıt vermiyor (ör. geliştirmede backend çalışmıyor)
  if ([502, 503, 504].includes(error.response.status)) return 'Sunucuya şu an ulaşılamıyor. Lütfen biraz sonra tekrar deneyin.'
  return fallback
}

/** Alan bazlı doğrulama hataları: { email: "Geçerli bir e-posta girin." } */
export function getFieldErrors(error) {
  return error?.response?.data?.fieldErrors ?? {}
}

export default client
