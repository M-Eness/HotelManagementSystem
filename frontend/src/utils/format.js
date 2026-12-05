// Intl: tarayıcının yerleşik biçimlendirme API'si. Türkçe para ve tarih formatı için kütüphane gerekmez.
const tryFormatter = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' })

/** 2500 -> "₺2.500,00" */
export function formatTRY(amount) {
  return tryFormatter.format(Number(amount ?? 0))
}

/** "2026-12-04" -> "4 Aralık 2026" */
export function formatDate(isoDate) {
  if (!isoDate) return '—'
  // Saat dilimi kaymasını önlemek için tarihi yerel gün olarak oluştur
  const [y, m, d] = isoDate.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
}
