import client from './client'

/** GET /api/room-types */
export async function getRoomTypes() {
  const { data } = await client.get('/room-types')
  return data
}

/** GET /api/room-types/{id} */
export async function getRoomType(id) {
  const { data } = await client.get(`/room-types/${id}`)
  return data
}

/** GET /api/room-types/{id}/reviews */
export async function getRoomTypeReviews(id) {
  const { data } = await client.get(`/room-types/${id}/reviews`)
  return data
}

/** GET /api/availability?checkIn=..&checkOut=..&guests=..  (axios params'ı URL'ye kendisi ekler) */
export async function searchAvailability({ checkIn, checkOut, guests }) {
  const { data } = await client.get('/availability', { params: { checkIn, checkOut, guests } })
  return data
}
