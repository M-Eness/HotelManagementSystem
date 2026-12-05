/** Rezervasyon durumlarının Türkçe adları ve renk sınıfları */
export const RESERVATION_STATUS = {
  CONFIRMED: { label: 'Onaylandı', tone: 'info' },
  CHECKED_IN: { label: 'Konaklıyor', tone: 'success' },
  CHECKED_OUT: { label: 'Tamamlandı', tone: 'neutral' },
  CANCELLED: { label: 'İptal edildi', tone: 'danger' },
}

/** Oda durumlarının Türkçe adları ve renk sınıfları (backend RoomStatus enum'u ile aynı) */
export const ROOM_STATUS = {
  AVAILABLE: { label: 'Müsait', tone: 'success' },
  OCCUPIED: { label: 'Dolu', tone: 'danger' },
  CLEANING: { label: 'Temizleniyor', tone: 'warning' },
  MAINTENANCE: { label: 'Bakımda', tone: 'neutral' },
}

/** Elle seçilebilen oda durumları. OCCUPIED sadece check-in ile verilir (backend de reddeder). */
export const MANUAL_ROOM_STATUSES = ['AVAILABLE', 'CLEANING', 'MAINTENANCE']
