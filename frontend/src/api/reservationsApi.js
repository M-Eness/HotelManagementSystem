import client from './client'

/** POST /api/reservations  { roomTypeId, checkIn, checkOut, guestCount } */
export async function createReservation(payload) {
  const { data } = await client.post('/reservations', payload)
  return data
}

/** GET /api/reservations  -> giriş yapan kullanıcının rezervasyonları */
export async function getMyReservations() {
  const { data } = await client.get('/reservations')
  return data
}

/** PATCH /api/reservations/{id}/cancel */
export async function cancelReservation(id) {
  const { data } = await client.patch(`/reservations/${id}/cancel`)
  return data
}

/** POST /api/reservations/{id}/review  { rating, comment } */
export async function createReview(id, review) {
  const { data } = await client.post(`/reservations/${id}/review`, review)
  return data
}

/** PUT /api/reservations/{id}/review  { rating, comment }  -> kendi yorumunu düzenler */
export async function updateReview(id, review) {
  const { data } = await client.put(`/reservations/${id}/review`, review)
  return data
}
