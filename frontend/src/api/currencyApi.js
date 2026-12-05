import client from './client'

/** GET /api/currency/rates -> { base: "TRY", date, rates: { TRY: 1, EUR: 0.018, ... }, stale } */
export async function getRates() {
  const { data } = await client.get('/currency/rates')
  return data
}
