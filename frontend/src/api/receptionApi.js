import client from './client'

// Resepsiyon uç noktaları: /api/reception/** (RECEPTIONIST veya ADMIN)

export const getDashboard = () => client.get('/reception/dashboard').then((r) => r.data)

/** status boşsa tüm rezervasyonlar */
export const getReservations = (status) =>
  client.get('/reception/reservations', { params: status ? { status } : {} }).then((r) => r.data)

export const checkIn = (id) => client.post(`/reception/reservations/${id}/check-in`).then((r) => r.data)
export const checkOut = (id) => client.post(`/reception/reservations/${id}/check-out`).then((r) => r.data)

export const addExtra = (id, extraId, quantity) =>
  client.post(`/reception/reservations/${id}/extras`, { extraId, quantity }).then((r) => r.data)
export const removeExtra = (id, lineId) =>
  client.delete(`/reception/reservations/${id}/extras/${lineId}`).then((r) => r.data)

export const getRooms = () => client.get('/reception/rooms').then((r) => r.data)
export const setRoomStatus = (id, status) =>
  client.patch(`/reception/rooms/${id}/status`, { status }).then((r) => r.data)

/** Personel de rezervasyon iptal edebilir (backend sahiplik kontrolünde personeli istisna tutar) */
export const cancelReservation = (id) => client.patch(`/reservations/${id}/cancel`).then((r) => r.data)

/** Aktif ek hizmetler (herkese açık liste) */
export const getActiveExtras = () => client.get('/extras').then((r) => r.data)
