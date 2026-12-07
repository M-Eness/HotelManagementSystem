# Lazuli Bosphorus — Otel Rezervasyon Yönetim Sistemi

BLM22441 Web Tasarımı ve Programlama dönem projesi (2026–2027 Güz)

**Canlı adres:** https://d2rnh5dldy2f1g.cloudfront.net

Misafirlerin oda tiplerini inceleyip tarih aralığına göre müsaitlik sorgulayarak rezervasyon yaptığı; resepsiyonun giriş-çıkış işlemlerini ve ek hizmetleri yönettiği; misafirlerin konaklama sonrası yorum bıraktığı bir otel sistemi. Oda fiyatları **Frankfurter API** ile farklı para birimlerinde gösterilir.

---

## İçindekiler

1. [Özellikler](#özellikler)
2. [Proje gereksinimlerinin karşılanması](#proje-gereksinimlerinin-karşılanması)
3. [Teknolojiler](#teknolojiler)
4. [Mimari](#mimari)
5. [Veritabanı](#veritabanı)
6. [Klasör yapısı](#klasör-yapısı)
7. [Yerelde çalıştırma](#yerelde-çalıştırma)
8. [Yayın (AWS)](#yayın-aws)
9. [API uç noktaları](#api-uç-noktaları)
10. [Güvenlik](#güvenlik)

---

## Özellikler

### Ziyaretçi ve misafir
- Oda tiplerini galeri (tam ekran görüntüleyici dahil), detaylı açıklama ve olanak listesiyle inceleme
- Tarih ve kişi sayısına göre **anlık müsaitlik araması** ve toplam fiyat hesaplama
- Fiyatları **TRY / EUR / USD / GBP** olarak görüntüleme (Frankfurter API)
- Kayıt olma, giriş yapma, profil ve şifre güncelleme
- Rezervasyon oluşturma, kendi rezervasyonlarını görme ve iptal etme
- Konaklama sonrası puan ve yorum yazma, yorumu sonradan düzenleme

### Resepsiyon
- Günlük pano: beklenen girişler, beklenen çıkışlar (gecikmişler dahil), oteldeki misafirler, doluluk oranı
- Check-in / check-out (oda durumu otomatik güncellenir), ödeme özeti
- Rezervasyona ek hizmet (kahvaltı, transfer, spa…) ekleme ve çıkarma
- Oda durumunu yönetme (müsait / temizleniyor / bakımda)
- **Sunucu tarafında oluşturulan (Thymeleaf), yazdırılabilir günlük pano**

### Yönetici
- Oda tipi, oda ve ek hizmet için tam CRUD (galeri ve olanak listesi dahil)
- Kullanıcı yönetimi: personel hesabı açma, rol değiştirme, şifre sıfırlama
- Yorum moderasyonu

---

## Proje gereksinimlerinin karşılanması

| Gereksinim | Karşılanma şekli |
|---|---|
| En az 5 tablo, tablolar arası ilişki, CRUD | 9 tablo; 1-N, N-N ve 1-1 ilişkiler; oda tipi, oda, ek hizmet ve kullanıcı için tam CRUD |
| Giriş / Kayıt | JWT tabanlı giriş ve kayıt (React), session tabanlı personel girişi (Thymeleaf) |
| Harici web servis | Frankfurter döviz kuru API'si (önbellek ve hata toleransıyla) |
| Uzaktan + gömülü arayüz | React SPA (uzaktan, REST API üzerinden) + Thymeleaf panosu (gömülü, sunucu tarafında) |
| Java 19+ / Spring Boot 3.x | Java 21, Spring Boot 3.5; Controller → Service → Repository katmanları |
| React + Thymeleaf | React ile misafir, resepsiyon ve yönetim arayüzleri; Thymeleaf ile personel girişi ve resepsiyon panosu |
| MySQL | MySQL 8.4 (yerel) / Amazon RDS MySQL 8.4 (yayın) |
| Güvenlik | Spring Security, BCrypt, JWT, rol tabanlı yetkilendirme, CSRF, CORS |
| Bulut yayını | AWS Elastic Beanstalk + RDS + CloudFront (HTTPS) |

---

## Teknolojiler

| Katman | Teknoloji |
|---|---|
| Backend | Java 21, Spring Boot 3.5 (Web, Data JPA, Security, Validation, Thymeleaf), Hibernate, JJWT, Lombok |
| Frontend | React 19, Vite, React Router, Axios |
| Veritabanı | MySQL 8.4 |
| Harici servis | [Frankfurter API](https://frankfurter.dev) (döviz kurları) |
| Yayın | AWS Elastic Beanstalk (Corretto 21), Amazon RDS, Amazon CloudFront |
| Araçlar | Maven, npm, IntelliJ IDEA |

---

## Mimari

```
                    ┌────────────────────────── Spring Boot (tek jar) ──────────────────────────┐
Tarayıcı            │                                                                          │
  React SPA ──JWT──►│  /api/**  ─► Güvenlik zinciri 1 (stateless JWT)                           │
                    │              ─► Controller ─► Service ─► Repository ─► MySQL              │
  Personel  ──────► │  /login, /reception/** ─► Güvenlik zinciri 2 (session + CSRF)              │
  (Thymeleaf)       │              ─► Thymeleaf şablonları (sunucu tarafı HTML)                  │
                    │                                                                          │
                    │  CurrencyService ──HTTP──► api.frankfurter.dev (1 saat önbellek)          │
                    └──────────────────────────────────────────────────────────────────────────┘
```

- **Katmanlı mimari:** Controller HTTP'yi karşılar, Service iş kurallarını uygular, Repository veritabanıyla konuşur. İş mantığı tek yerde olduğu için React API'si ve Thymeleaf panosu aynı servisleri kullanır.
- **İki güvenlik zinciri:** React için durumsuz (stateless) JWT, Thymeleaf için session tabanlı form girişi.
- **DTO kullanımı:** Entity'ler dışarıya hiç açılmaz; istek ve cevaplar ayrı veri sınıflarıyla (record) taşınır. Böylece şifre hash'i gibi alanlar sızmaz ve "mass assignment" açığı oluşmaz.
- **Tek jar:** Yayın derlemesinde React uygulaması jar'ın içine gömülür; tek bir dosya hem siteyi hem API'yi sunar.

---

## Veritabanı

Tablolar, entity sınıflarından Hibernate tarafından otomatik oluşturulur (`ddl-auto=update`).

```
users ──1─N── reservations ──N─1── rooms ──N─1── room_types ──1─N── room_type_images
                 │    │                              └────────1─N── room_type_amenities
                 │    └──1─N── reservation_extras ──N─1── extras          (N-N ara tablo)
                 └──1─1── reviews
```

| Tablo | Açıklama |
|---|---|
| `users` | Kullanıcılar; rol: `GUEST`, `RECEPTIONIST`, `ADMIN`. Şifreler BCrypt ile saklanır |
| `room_types` | Oda tipleri: ad, açıklamalar, gecelik fiyat, kapasite, m², yatak, manzara |
| `room_type_images` | Oda tipi galeri görselleri (sıralı) |
| `room_type_amenities` | Oda tipi olanakları (sıralı) |
| `rooms` | Fiziksel odalar; durum: `AVAILABLE`, `OCCUPIED`, `CLEANING`, `MAINTENANCE` |
| `reservations` | Rezervasyonlar; durum: `CONFIRMED` → `CHECKED_IN` → `CHECKED_OUT` (veya `CANCELLED`) |
| `extras` | Ek hizmetler (kahvaltı, transfer, spa…) |
| `reservation_extras` | Rezervasyon ↔ ek hizmet ara tablosu; adet ve eklendiği andaki birim fiyat |
| `reviews` | Konaklama sonrası yorumlar; her rezervasyona en fazla bir yorum |

**Müsaitlik kuralı:** İki tarih aralığı, `mevcut.giriş < istenen.çıkış` **ve** `mevcut.çıkış > istenen.giriş` ise çakışır. İptal edilmiş ve çıkışı yapılmış rezervasyonlar odayı meşgul etmez. Aynı odaya eşzamanlı rezervasyonu önlemek için oda satırı kilitlenir (`SELECT … FOR UPDATE`).

---

## Klasör yapısı

```
HotelManagementSystem/
├── backend/                         Spring Boot uygulaması
│   ├── pom.xml                      Bağımlılıklar + "prod" derleme profili
│   └── src/main/
│       ├── java/com/hotel/backend/
│       │   ├── entity/              Veritabanı tabloları (JPA)
│       │   ├── repository/          Veritabanı erişimi (Spring Data JPA)
│       │   ├── service/             İş kuralları
│       │   ├── controller/api/      REST API (React için, JSON)
│       │   ├── controller/web/      Thymeleaf sayfaları, React adres yönlendirmesi
│       │   ├── dto/                 İstek / cevap veri sınıfları
│       │   ├── security/            JWT ve kimlik doğrulama
│       │   ├── config/              Güvenlik ayarları, şifreleme, örnek veri
│       │   ├── exception/           Merkezi hata yönetimi
│       │   └── client/              Frankfurter API istemcisi
│       └── resources/
│           ├── application-prod.properties   Yayın ayarları (şifreler ortam değişkeninden)
│           ├── application.properties.example Yerel ayar şablonu
│           ├── seed/room-types.json          Örnek oda tipi içerikleri
│           ├── templates/                    Thymeleaf şablonları
│           └── static/css/                   Thymeleaf stilleri
└── frontend/                        React uygulaması (ayrıntı: frontend/README.md)
    └── src/ pages, components, api, context, hooks, utils, config
```

---

## Yerelde çalıştırma

### Gereksinimler
- JDK 21
- Node.js 20+ ve npm
- MySQL 8.x (çalışır durumda)

### 1. Backend

```bash
cd backend
cp src/main/resources/application.properties.example src/main/resources/application.properties
```

`application.properties` içindeki MySQL şifresini ve JWT anahtarını düzenleyin (anahtar üretmek için: `openssl rand -base64 64`). Ardından:

```bash
./mvnw spring-boot:run
```

Uygulama `http://localhost:8080` adresinde açılır. İlk açılışta `hotel_db` veritabanı, tablolar ve örnek veriler otomatik oluşturulur.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Uygulama `http://localhost:5173` adresinde açılır. `/api`, `/login` ve `/reception` istekleri Vite tarafından 8080'deki backend'e aktarılır.

### Yereldeki örnek hesaplar

Yalnızca yerel geliştirme içindir; yayında bu hesapların şifreleri ortam değişkenlerinden gelir.

| Rol | E-posta | Şifre |
|---|---|---|
| Yönetici | `admin@hotel.com` | `admin123` |
| Resepsiyon | `resepsiyon@hotel.com` | `resepsiyon123` |
| Misafir | `misafir@hotel.com` | `misafir123` |
| Misafir | `ayse@hotel.com` | `misafir123` |

Personel girişi iki yerden yapılabilir: React uygulamasında `/giris` (resepsiyon ve yönetim panelleri) veya Thymeleaf'te `/login` (yazdırılabilir pano).

---

## Yayın (AWS)

```
Kullanıcı ──HTTPS──► CloudFront ──HTTP──► Elastic Beanstalk (Java 21, jar) ──► RDS MySQL
                     (sertifika)          (nginx + Spring Boot, port 5000)    (internete kapalı)
```

### Yayın jar'ını derleme

```bash
cd backend
./mvnw -Pprod clean package -DskipTests
```

`prod` profili React uygulamasını derleyip jar'ın içine (`static/`) koyar ve yerel `application.properties` dosyasını jar'a dahil etmez. Çıktı: `backend/target-prod/backend-0.0.1-SNAPSHOT.jar`.

### Ortam değişkenleri (Elastic Beanstalk)

| Değişken | Açıklama |
|---|---|
| `SPRING_PROFILES_ACTIVE` | `prod` |
| `SERVER_PORT` | `5000` (Beanstalk'un nginx'i bu porta yönlendirir) |
| `DB_URL` | `jdbc:mysql://<rds-adresi>:3306/hotel_db?createDatabaseIfNotExist=true&serverTimezone=UTC` |
| `DB_USERNAME`, `DB_PASSWORD` | RDS kullanıcı bilgileri |
| `JWT_SECRET` | JWT imza anahtarı (Base64, en az 256 bit) |
| `SEED_ADMIN_PASSWORD`, `SEED_RECEPTION_PASSWORD`, `SEED_GUEST_PASSWORD` | İlk açılışta oluşturulan örnek hesapların şifreleri |
| `CORS_ALLOWED_ORIGINS` | İzin verilen adresler (CloudFront ve Beanstalk adresleri, virgülle) |
| `JAVA_TOOL_OPTIONS` | `-Xmx512m` |

Varsayılan değeri olmayan bir değişken eksikse uygulama bilerek açılmaz.

### Kurulum özeti
1. **RDS:** MySQL 8.4, `db.t4g.micro`, genel erişim kapalı, başlangıç veritabanı `hotel_db`.
2. **Elastic Beanstalk:** Java (Corretto 21) platformu, tek sunucu (single instance), jar yüklenir, ortam değişkenleri girilir.
3. **Güvenlik grubu:** RDS'ye 3306 portundan yalnızca Beanstalk sunucusunun güvenlik grubu erişebilir.
4. **CloudFront:** Kaynak (origin) Beanstalk adresi (HTTP), izleyici için HTTP → HTTPS yönlendirmesi, önbellek kapalı, tüm başlık/çerez/parametreler iletilir.

Güncelleme için yeni jar Beanstalk'ta **Upload and deploy** ile yüklenir; veritabanı korunur.

---

## API uç noktaları

Herkese açık uç noktalar dışındakiler `Authorization: Bearer <token>` başlığı gerektirir. Hata cevapları tek tip JSON formatındadır: `{ timestamp, status, error, message, path, fieldErrors? }`.

### Kimlik ve profil
| Metot | Adres | Erişim | Açıklama |
|---|---|---|---|
| POST | `/api/auth/register` | Herkes | Kayıt (her zaman `GUEST` rolüyle) |
| POST | `/api/auth/login` | Herkes | Giriş, JWT döner |
| GET | `/api/auth/me` | Giriş yapmış | Oturum sahibinin bilgileri |
| PUT | `/api/profile` | Giriş yapmış | Ad ve telefon güncelleme |
| PUT | `/api/profile/password` | Giriş yapmış | Şifre değiştirme (mevcut şifre doğrulanır) |

### Odalar, müsaitlik, döviz
| Metot | Adres | Erişim | Açıklama |
|---|---|---|---|
| GET | `/api/room-types` | Herkes | Oda tipleri (galeri, olanaklar, puan) |
| GET | `/api/room-types/{id}` | Herkes | Oda tipi detayı |
| GET | `/api/room-types/{id}/reviews` | Herkes | Oda tipinin yorumları |
| GET | `/api/availability?checkIn=&checkOut=&guests=` | Herkes | Tarihe göre boş oda sayısı ve toplam fiyat |
| GET | `/api/extras` | Herkes | Aktif ek hizmetler |
| GET | `/api/currency/rates` | Herkes | Döviz kurları (Frankfurter) |
| GET | `/api/currency/convert?amount=&to=` | Herkes | Tutar dönüştürme |

### Rezervasyon ve yorum (misafir)
| Metot | Adres | Açıklama |
|---|---|---|
| POST | `/api/reservations` | Rezervasyon oluşturma |
| GET | `/api/reservations` | Kendi rezervasyonları |
| GET | `/api/reservations/{id}` | Rezervasyon detayı (sahibi veya personel) |
| PATCH | `/api/reservations/{id}/cancel` | İptal |
| POST | `/api/reservations/{id}/review` | Yorum yazma (çıkış yapılmış konaklamalar) |
| PUT | `/api/reservations/{id}/review` | Kendi yorumunu düzenleme |

### Resepsiyon (`RECEPTIONIST`, `ADMIN`)
| Metot | Adres | Açıklama |
|---|---|---|
| GET | `/api/reception/dashboard` | Günlük özet |
| GET | `/api/reception/reservations?status=` | Tüm rezervasyonlar |
| POST | `/api/reception/reservations/{id}/check-in` | Giriş |
| POST | `/api/reception/reservations/{id}/check-out` | Çıkış (ödeme özeti döner) |
| POST | `/api/reception/reservations/{id}/extras` | Ek hizmet ekleme |
| DELETE | `/api/reception/reservations/{id}/extras/{lineId}` | Ek hizmet çıkarma |
| GET | `/api/reception/rooms` | Odalar |
| PATCH | `/api/reception/rooms/{id}/status` | Oda durumu |

### Yönetim (`ADMIN`)
| Metot | Adres | Açıklama |
|---|---|---|
| POST · PUT · DELETE | `/api/admin/room-types`, `/api/admin/room-types/{id}` | Oda tipi CRUD |
| GET · POST · PUT · DELETE | `/api/admin/rooms`, `/api/admin/rooms/{id}` | Oda CRUD |
| PATCH | `/api/admin/rooms/{id}/status` | Oda durumu |
| GET · POST · PUT · DELETE | `/api/admin/extras`, `/api/admin/extras/{id}` | Ek hizmet CRUD |
| GET · POST · PUT · DELETE | `/api/admin/users`, `/api/admin/users/{id}` | Kullanıcı yönetimi |
| GET · DELETE | `/api/admin/reviews`, `/api/admin/reviews/{id}` | Yorum moderasyonu |

### Sunucu tarafı sayfalar (Thymeleaf)
| Adres | Açıklama |
|---|---|
| `/login` | Personel girişi (form login, CSRF korumalı) |
| `/reception/board` | Yazdırılabilir günlük resepsiyon panosu (`RECEPTIONIST`, `ADMIN`) |

---

## Güvenlik

- **Şifreler** BCrypt ile tek yönlü ve tuzlu olarak saklanır; hiçbir cevapta yer almaz.
- **JWT** gizli bir anahtarla HMAC imzalanır; geçerlilik süresi 24 saattir. Kullanıcının rolü her istekte veritabanından okunur; rolü değiştirilen veya silinen kullanıcının eski token'ı yetki kazandırmaz.
- **Rol tabanlı yetki:** `/api/admin/**` yalnızca yöneticiye, `/api/reception/**` resepsiyon ve yöneticiye açıktır.
- **Kayıtta rol alınmaz:** Herkes `GUEST` olarak kaydolur (mass assignment koruması). Kullanıcı kimliği istekten değil token'dan alınır; kimse başkası adına işlem yapamaz.
- **CSRF:** Session kullanan Thymeleaf zincirinde açıktır; JWT kullanan API'de gerekmez.
- **CORS:** Yalnızca uygulamanın kendi adreslerine izin verilir.
- **Eşzamanlılık:** Rezervasyonda oda satırı kilitlenir; aynı oda iki kişiye verilemez.
- **Gizli bilgiler** kodda veya git'te bulunmaz; yayında ortam değişkenlerinden okunur.
- **Veritabanı** internete kapalıdır; yalnızca uygulama sunucusu erişebilir.
