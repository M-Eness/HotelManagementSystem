import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../api/client'

/**
 * Özel hook: bir listeyi API'den yükler; yükleniyor/hata durumlarını ve yeniden yüklemeyi yönetir.
 * Admin panelindeki dört tablo da aynı işi yaptığı için tekrar eden kod tek yerde toplandı.
 *   const { items, error, loading, reload } = useAsyncList(api.listExtras)
 */
export default function useAsyncList(loader) {
  const [state, setState] = useState({ items: [], error: '', loaded: false })

  const reload = useCallback(
    () =>
      loader()
        .then((items) => setState({ items, error: '', loaded: true }))
        .catch((err) => setState({ items: [], error: getErrorMessage(err), loaded: true })),
    [loader],
  )

  useEffect(() => {
    reload()
  }, [reload])

  return { items: state.items, error: state.error, loading: !state.loaded, reload }
}
