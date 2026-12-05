package com.hotel.backend.controller.web;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * React adreslerini index.html'e yönlendirir.
 *
 * React uygulaması bir SPA'dır (Single Page Application, "tek sayfalık uygulama"): tarayıcıya tek bir
 * index.html yüklenir; /odalar, /giris gibi "sayfaları" sunucu değil, tarayıcıdaki React Router çizer.
 *
 * Sorun: React Router adresleri (/odalar/3, /giris ...) sadece tarayıcıda var. Kullanıcı bu adresi
 * doğrudan yazarsa veya sayfayı yenilerse istek sunucuya gelir; Spring'de böyle bir dosya/controller
 * olmadığı için 404 döner.
 * Çözüm: Bu adresler için index.html'i döndür (forward: sunucu içi aktarım, adres çubuğu değişmez).
 * React yüklenince adres çubuğundaki yola bakıp doğru sayfayı kendisi çizer.
 *
 * /api/**, /reception/** (Thymeleaf), /login ve statik dosyalar (nokta içerenler: .js, .css, .svg)
 * buraya düşmez: daha özel eşleşmeler önceliklidir ve regex nokta içeren yolları dışlar.
 */
@Controller
public class FrontendRouteController {

    @GetMapping({
            "/", "/giris", "/kayit", "/odalar", "/odalar/{id}", "/hesabim",
            "/rezervasyon", "/rezervasyonlarim", "/resepsiyon", "/yonetim",
            // Bilinmeyen tek parçalı adresler de React'e gitsin; React kendi "Sayfa bulunamadı" ekranını gösterir
            "/{path:[a-z0-9-]+}"
    })
    public String reactApp() {
        return "forward:/index.html";
    }
}
