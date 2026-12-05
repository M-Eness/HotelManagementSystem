import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getRates } from '../api/currencyApi'

/** Desteklenen para birimleri (backend'deki app.currency.targets ile aynı) */
// oxlint-disable-next-line react/only-export-components
export const CURRENCIES = {
  TRY: 'Türk Lirası',
  EUR: 'Euro',
  USD: 'ABD Doları',
  GBP: 'İngiliz Sterlini',
}

const STORAGE_KEY = 'hotel.currency'
const CurrencyContext = createContext(null)

/**
 * Seçili para birimi + Frankfurter kurları. Kurlar uygulama açılınca BİR KEZ çekilir,
 * tüm fiyatlar tarayıcıda çevrilir (her fiyat için ayrı istek atılmaz).
 * Veritabanındaki fiyatlar her zaman TRY'dir; çeviri sadece gösterim içindir.
 */
export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState(() => localStorage.getItem(STORAGE_KEY) || 'TRY')
  const [ratesInfo, setRatesInfo] = useState(null)   // { date, rates, stale }
  const [ratesError, setRatesError] = useState(false)

  useEffect(() => {
    let cancelled = false
    getRates()
      .then((data) => !cancelled && setRatesInfo(data))
      .catch(() => !cancelled && setRatesError(true))   // Frankfurter'a ulaşılamadı -> TL göster
    return () => {
      cancelled = true
    }
  }, [])

  const setCurrency = useCallback((code) => {
    localStorage.setItem(STORAGE_KEY, code)
    setCurrencyState(code)
  }, [])

  // Kur yoksa (hata / henüz yüklenmedi) seçim ne olursa olsun TRY göster
  const activeCurrency = currency !== 'TRY' && ratesInfo?.rates?.[currency] ? currency : 'TRY'

  /** TRY tutarı seçili para biriminde biçimlendirir: 2500 -> "€45,39" */
  const format = useCallback(
    (amountTRY) => {
      const rate = activeCurrency === 'TRY' ? 1 : ratesInfo.rates[activeCurrency]
      return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: activeCurrency })
        .format(Number(amountTRY ?? 0) * rate)
    },
    [activeCurrency, ratesInfo],
  )

  const value = useMemo(
    () => ({
      currency: activeCurrency,
      selectedCurrency: currency,
      setCurrency,
      format,
      ratesDate: ratesInfo?.date ?? null,
      ratesStale: Boolean(ratesInfo?.stale),
      ratesAvailable: Boolean(ratesInfo) && !ratesError,
    }),
    [activeCurrency, currency, setCurrency, format, ratesInfo, ratesError],
  )

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useCurrency() {
  const ctx = useContext(CurrencyContext)
  if (!ctx) throw new Error('useCurrency, CurrencyProvider içinde kullanılmalıdır.')
  return ctx
}
