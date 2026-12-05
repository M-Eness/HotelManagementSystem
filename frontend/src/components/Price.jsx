import { useCurrency } from '../context/CurrencyContext'
import { formatTRY } from '../utils/format'

/**
 * Fiyatı seçili para biriminde gösterir. TL dışında bir birim seçiliyse
 * asıl (bağlayıcı) TL tutarını küçük olarak altına yazar.
 */
export default function Price({ amount, showOriginal = false, className = '' }) {
  const { currency, format } = useCurrency()
  return (
    <span className={'price ' + className}>
      {format(amount)}
      {showOriginal && currency !== 'TRY' && <small className="price-original">{formatTRY(amount)}</small>}
    </span>
  )
}
