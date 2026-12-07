# Otel Rezervasyon — Frontend (React)

React 19 + Vite ile geliştirilmiş tek sayfa uygulaması (SPA). Backend'in REST API'sini (`/api/**`) kullanır.

## Çalıştırma (geliştirme)

Önce backend'i (Spring Boot, port 8080) başlatın, sonra:

```bash
npm install
npm run dev
```

Uygulama `http://localhost:5173` adresinde açılır. `/api` istekleri Vite proxy'si ile `http://localhost:8080`'e aktarılır (`vite.config.js`).

## Klasör yapısı

| Klasör | İçerik |
|---|---|
| `src/api` | axios istemcisi (token ekleyen ve 401 yakalayan interceptor'lar), API fonksiyonları |
| `src/context` | `AuthContext`: giriş yapan kullanıcı, login / register / logout |
| `src/components` | Ortak bileşenler: Layout, Navbar, ProtectedRoute, FormField, Alert, Spinner |
| `src/pages` | Sayfalar (her rota bir sayfa bileşeni) |
| `src/utils` | Biçimlendirme (TL, tarih) ve rol yardımcıları |
