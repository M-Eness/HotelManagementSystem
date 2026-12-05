/**
 * Tarihler API'ye "YYYY-AA-GG" metni olarak gider (Java LocalDate).
 * new Date().toISOString() UTC'ye çevirdiği için gece yarısına yakın saatlerde bir gün kayabilir;
 * bu yüzden yerel tarihten elle oluşturuyoruz.
 */
export function toISODate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function todayISO() {
  return toISODate(new Date())
}

/** addDays("2026-12-05", 2) -> "2026-12-07" */
export function addDays(isoDate, days) {
  const [y, m, d] = isoDate.split('-').map(Number)
  return toISODate(new Date(y, m - 1, d + days))
}

/** İki tarih arasındaki gece sayısı */
export function nightsBetween(checkIn, checkOut) {
  const [y1, m1, d1] = checkIn.split('-').map(Number)
  const [y2, m2, d2] = checkOut.split('-').map(Number)
  return Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / 86_400_000)
}

/** Arama parametrelerinin geçerli olup olmadığını kontrol eder; hata mesajı veya null döner. */
export function validateStay({ checkIn, checkOut, guests }) {
  if (!checkIn || !checkOut) return 'Giriş ve çıkış tarihlerini seçin.'
  if (checkIn < todayISO()) return 'Giriş tarihi bugünden önce olamaz.'   // ISO metinler alfabetik = kronolojik
  if (checkOut <= checkIn) return 'Çıkış tarihi giriş tarihinden sonra olmalıdır.'
  if (nightsBetween(checkIn, checkOut) > 30) return 'En fazla 30 gecelik rezervasyon yapılabilir.'
  if (!(guests >= 1 && guests <= 10)) return 'Kişi sayısı 1 ile 10 arasında olmalıdır.'
  return null
}

/** Rezervasyon sayfasının adresi: /rezervasyon?roomTypeId=2&checkIn=..&checkOut=..&guests=2 */
export function bookingUrl(roomTypeId, { checkIn, checkOut, guests }) {
  const params = new URLSearchParams({ roomTypeId, checkIn, checkOut, guests })
  return `/rezervasyon?${params}`
}
