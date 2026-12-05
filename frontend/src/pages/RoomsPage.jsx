import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { getErrorMessage } from '../api/client'
import { getRoomTypes, searchAvailability } from '../api/roomsApi'
import Alert from '../components/Alert'
import RoomTypeCard from '../components/RoomTypeCard'
import SearchForm from '../components/SearchForm'
import Spinner from '../components/Spinner'
import { HOTEL } from '../config/hotel'
import { bookingUrl } from '../utils/dates'
import { formatDate } from '../utils/format'

/**
 * Odalar ve müsaitlik araması. Arama değerleri URL'de tutulur (?checkIn=..&checkOut=..&guests=..):
 * sayfa yenilense veya bağlantı paylaşılsa da aynı arama sonucu görünür.
 */
export default function RoomsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const search = {
    checkIn: searchParams.get('checkIn') ?? '',
    checkOut: searchParams.get('checkOut') ?? '',
    guests: Number(searchParams.get('guests')) || 2,
  }
  const hasSearch = Boolean(search.checkIn && search.checkOut)

  const { checkIn, checkOut, guests } = search   // effect'e nesne değil ilkel değerler (string/number) veriyoruz
  const queryKey = hasSearch ? `${checkIn}|${checkOut}|${guests}` : 'all'

  // Sonucu, HANGİ aramaya ait olduğuyla (key) birlikte saklıyoruz.
  // "Yükleniyor" ayrı bir state değil, türetilmiş bir değer: elimizdeki sonuç şu anki aramaya ait değilse yükleniyoruz.
  const [result, setResult] = useState({ key: null, items: [], error: '' })
  const loading = result.key !== queryKey
  const items = loading ? [] : result.items   // arama değişirken eski sonuçlar gösterilmez
  const error = loading ? '' : result.error

  // Bağımlılık dizisi: arama değişince (URL değişince) effect yeniden çalışır ve yeni sonuçları çeker
  useEffect(() => {
    let cancelled = false
    const request = hasSearch ? searchAvailability({ checkIn, checkOut, guests }) : getRoomTypes()
    request
      .then((data) => !cancelled && setResult({ key: queryKey, items: data, error: '' }))
      .catch((err) => !cancelled && setResult({ key: queryKey, items: [], error: getErrorMessage(err) }))
    return () => {
      cancelled = true   // yeni arama başladıysa eski isteğin sonucu yok sayılır (yarış durumu önlenir)
    }
  }, [queryKey, hasSearch, checkIn, checkOut, guests])

  const handleSearch = (values) => {
    setSearchParams({ checkIn: values.checkIn, checkOut: values.checkOut, guests: String(values.guests) })
  }

  const availableCount = hasSearch ? items.filter((a) => a.availableRooms > 0).length : items.length

  return (
    <>
    <section className="page-banner">
      <img src={HOTEL.heroImage} alt="" />
      <div className="container">
        <p className="eyebrow">{HOTEL.fullNameUpper}</p>
        <h1>Odalar ve Süitler</h1>
        <p>Tarihlerinizi seçin; size uygun odaları, anlık müsaitliği ve toplam fiyatı görün.</p>
      </div>
    </section>
    <div className="container page">
      {/* key: arama değişince formu sıfırlayıp URL'deki değerlerle yeniden başlat */}
      <SearchForm key={searchParams.toString()} initial={search} onSearch={handleSearch} />

      {hasSearch && !loading && !error && (
        <p className="result-summary">
          <strong>{formatDate(search.checkIn)} – {formatDate(search.checkOut)}</strong>, {search.guests} kişi için{' '}
          {availableCount > 0 ? `${availableCount} oda tipi müsait.` : 'müsait oda bulunamadı. Farklı tarihler deneyin.'}
        </p>
      )}

      {loading && <Spinner label={hasSearch ? 'Müsaitlik kontrol ediliyor...' : 'Odalar yükleniyor...'} />}
      <Alert>{error}</Alert>

      {!loading && !error && (
        <div className="card-grid">
          {hasSearch
            ? items.map((a) => (
                <RoomTypeCard
                  key={a.roomType.id}
                  roomType={a.roomType}
                  availability={a}
                  bookingLink={bookingUrl(a.roomType.id, search)}
                />
              ))
            : items.map((rt) => <RoomTypeCard key={rt.id} roomType={rt} />)}
        </div>
      )}
    </div>
    </>
  )
}
