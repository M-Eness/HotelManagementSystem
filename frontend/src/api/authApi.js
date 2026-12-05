import client from './client'

// Her fonksiyon backend'deki bir uç noktaya karşılık gelir (AuthController).
// axios cevabın JSON gövdesini response.data içinde verir.

export async function login(email, password) {
  const { data } = await client.post('/auth/login', { email, password })
  return data // { token, tokenType, expiresInMs, user }
}

export async function register(form) {
  const { data } = await client.post('/auth/register', form)
  return data
}

export async function fetchMe() {
  const { data } = await client.get('/auth/me')
  return data // { id, fullName, email, phone, role }
}
