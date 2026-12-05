import { CURRENCIES, useCurrency } from '../context/CurrencyContext'

/** Navbar'daki para birimi seçimi. Kurlar alınamadıysa devre dışı kalır (fiyatlar TL gösterilir). */
export default function CurrencySelector() {
  const { selectedCurrency, setCurrency, ratesAvailable, ratesDate, ratesStale } = useCurrency()

  const title = ratesAvailable
    ? `Kurlar: Frankfurter API, ${ratesDate}${ratesStale ? ' (son bilinen)' : ''}`
    : 'Döviz kurları şu an alınamıyor; fiyatlar TL gösteriliyor.'

  return (
    <label className="currency-select" title={title}>
      <span className="sr-only">Para birimi</span>
      <select
        value={ratesAvailable ? selectedCurrency : 'TRY'}
        onChange={(e) => setCurrency(e.target.value)}
        disabled={!ratesAvailable}
      >
        {Object.keys(CURRENCIES).map((code) => (
          <option key={code} value={code}>{code}</option>
        ))}
      </select>
    </label>
  )
}
