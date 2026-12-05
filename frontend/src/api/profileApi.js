import client from './client'

/** PUT /api/profile  { fullName, phone } -> güncel kullanıcı */
export async function updateProfile(body) {
  const { data } = await client.put('/profile', body)
  return data
}

/** PUT /api/profile/password  { currentPassword, newPassword } -> 204 (gövdesiz) */
export async function changePassword(currentPassword, newPassword) {
  await client.put('/profile/password', { currentPassword, newPassword })
}
