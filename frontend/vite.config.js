import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Geliştirme sırasında /api ile başlayan istekleri Spring Boot'a (8080) aktar.
    // Böylece tarayıcı açısından React ve API aynı adresten (5173) geliyormuş gibi olur:
    // CORS sorunu yaşanmaz ve yayında (React build'i Spring Boot içinde) da aynı göreli adresler çalışır.
    proxy: {
      '/api': 'http://localhost:8080',
      // Thymeleaf sayfaları (personel girişi ve yazdırılabilir pano) da Spring Boot'tan gelir.
      // Yayında hepsi aynı sunucuda olacağı için geliştirmede de aynı adreslerle çalışsın.
      '/reception': 'http://localhost:8080',
      '/login': 'http://localhost:8080',
      '/logout': 'http://localhost:8080',
      '/css': 'http://localhost:8080',
    },
  },
})
