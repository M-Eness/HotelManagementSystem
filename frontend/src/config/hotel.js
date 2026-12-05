/**
 * Otelin marka bilgileri tek yerde. Adı veya iletişim bilgilerini değiştirmek için sadece bu dosya düzenlenir.
 * (Kurgusal bir oteldir; adres ve telefon örnektir.)
 */
const img = (id, w = 1600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`

export const HOTEL = {
  name: 'Lazuli',
  fullName: 'Lazuli Bosphorus',
  // Büyük harfli gösterim: CSS text-transform, sayfa dili Türkçe olduğu için i'yi İ yapar (LAZULİ).
  // Metni baştan büyük harfle verince CSS dönüştürecek bir şey bulamaz.
  fullNameUpper: 'LAZULI BOSPHORUS',
  tagline: 'Bosphorus · İstanbul',
  slogan: "Boğaz'ın kalbinde, zamansız bir konfor.",
  intro:
    "Adını Boğaz'ın derin mavisini andıran lapis lazuli taşından alan otelimiz, tarihi yarımadanın siluetine bakan " +
    'eşsiz konumunda; helal konsepti, rafine tasarımı ve kişiye özel hizmetiyle İstanbul\'u huzur içinde yeniden keşfetmeniz için tasarlandı.',
  /** Helal konsept: otel genelinde alkol servis edilmez, mutfak helal sertifikalıdır */
  conceptNote: 'Helal sertifikalı mutfak · Alkolsüz konsept · Kadın ve erkeklere ayrı hamam & spa',
  prayerRoom: 'Lobi katında, kadın ve erkek bölümlü mescit',
  address: 'Kuruçeşme Caddesi No: 1, Beşiktaş, İstanbul',
  phone: '+90 212 000 00 00',
  email: 'rezervasyon@lazuli.example',
  checkInTime: '14:00',
  checkOutTime: '12:00',
  heroImage: img('1527838832700-5059252407fa', 2400),
  locationImage: img('1524231757912-21f4fe3a7200', 1800),
  authImage: img('1571896349842-33c89424de2d', 1400),
}

/** Ana sayfadaki "Otel olanakları" galerisi */
export const FACILITIES = [
  { title: 'Sonsuzluk Havuzu', text: 'Boğaz silüetine uzanan ısıtmalı açık havuz; ayrıca kadınlara özel kapalı havuz.', image: img('1571896349842-33c89424de2d') },
  { title: 'Hamam & Spa', text: 'Kadın ve erkeklere ayrı bölümlerde Türk hamamı, buhar odası ve bakım ritüelleri.', image: img('1540555700478-4be289fbecef') },
  { title: 'Mavi Restoran', text: 'Helal sertifikalı mutfağımızda Anadolu ve Osmanlı lezzetleri; alkolsüz konsept.', image: img('1529042410759-befb1204b468') },
  { title: 'Sabah Kahvaltısı', text: 'Yerel üreticilerden taze ürünlerle hazırlanan zengin serpme kahvaltı.', image: img('1504754524776-8f4f37790ca0') },
  { title: 'Lobi & Kütüphane', text: 'Şömine başında kitap ve Türk kahvesi eşliğinde sakin bir mola.', image: img('1590381105924-c72589b9ef3f') },
  { title: 'Boğaz Turu', text: 'Otelin özel teknesiyle tarihi yarımadaya ve Boğaz kıyılarına günlük turlar.', image: img('1541432901042-2d8bd64b4a9b') },
]

/** Kısa öne çıkan bilgiler */
export const HIGHLIGHTS = [
  { value: '50 m', label: "Boğaz'a uzaklık" },
  { value: '7/24', label: 'Concierge ve oda servisi' },
  { value: '1.200 m²', label: 'Spa ve wellness alanı' },
  { value: '%100', label: 'Helal mutfak, alkolsüz konsept' },
]
