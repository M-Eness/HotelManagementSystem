import client from './client'

// Yönetici uç noktaları: /api/admin/** (sadece ADMIN). Her kaynak için CRUD fonksiyonları.

// Oda tipleri (listeleme herkese açık uç noktadan)
export const listRoomTypes = () => client.get('/room-types').then((r) => r.data)
export const createRoomType = (body) => client.post('/admin/room-types', body).then((r) => r.data)
export const updateRoomType = (id, body) => client.put(`/admin/room-types/${id}`, body).then((r) => r.data)
export const deleteRoomType = (id) => client.delete(`/admin/room-types/${id}`)

// Odalar
export const listRooms = (roomTypeId) =>
  client.get('/admin/rooms', { params: roomTypeId ? { roomTypeId } : {} }).then((r) => r.data)
export const createRoom = (body) => client.post('/admin/rooms', body).then((r) => r.data)
export const updateRoom = (id, body) => client.put(`/admin/rooms/${id}`, body).then((r) => r.data)
export const updateRoomStatus = (id, status) =>
  client.patch(`/admin/rooms/${id}/status`, { status }).then((r) => r.data)
export const deleteRoom = (id) => client.delete(`/admin/rooms/${id}`)

// Ek hizmetler (admin listesi pasifleri de içerir)
export const listExtras = () => client.get('/admin/extras').then((r) => r.data)
export const createExtra = (body) => client.post('/admin/extras', body).then((r) => r.data)
export const updateExtra = (id, body) => client.put(`/admin/extras/${id}`, body).then((r) => r.data)
export const deleteExtra = (id) => client.delete(`/admin/extras/${id}`)

// Yorumlar
export const listReviews = () => client.get('/admin/reviews').then((r) => r.data)
export const deleteReview = (id) => client.delete(`/admin/reviews/${id}`)

// Kullanıcılar
export const listUsers = (role) =>
  client.get('/admin/users', { params: role ? { role } : {} }).then((r) => r.data)
export const createUser = (body) => client.post('/admin/users', body).then((r) => r.data)
export const updateUser = (id, body) => client.put(`/admin/users/${id}`, body).then((r) => r.data)
export const deleteUser = (id) => client.delete(`/admin/users/${id}`)
