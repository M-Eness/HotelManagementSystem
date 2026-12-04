package com.hotel.backend.controller.web;

import com.hotel.backend.dto.currency.CurrencyRatesResponse;
import com.hotel.backend.dto.reception.ReceptionDashboardResponse;
import com.hotel.backend.dto.reservation.ReservationResponse;
import com.hotel.backend.exception.ExternalServiceException;
import com.hotel.backend.security.UserPrincipal;
import com.hotel.backend.service.CurrencyService;
import com.hotel.backend.service.ReceptionService;
import com.hotel.backend.service.RoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

/**
 * Sunucu tarafında oluşturulan (Server-Side Rendering) resepsiyon panosu.
 *
 * React panelinden farkı: Burada HTML'i SUNUCU üretir. Controller verileri Model'e koyar,
 * Thymeleaf şablonu (templates/reception/board.html) bu verilerle HTML'i doldurur ve
 * tarayıcıya hazır sayfa gider. Tarayıcıda JavaScript çalışmasına gerek yoktur.
 *
 * Veriyi React'in kullandığı AYNI servisten alır (ReceptionService.dashboard()):
 * iş mantığı tek yerde, sadece sunum farklı.
 */
@Controller
@RequiredArgsConstructor
public class ReceptionBoardController {

    private static final Locale TR = Locale.of("tr", "TR");

    private final ReceptionService receptionService;
    private final RoomService roomService;
    private final CurrencyService currencyService;

    /** GET /reception/board  (sadece RECEPTIONIST / ADMIN; kural SecurityConfig web zincirinde) */
    @GetMapping("/reception/board")
    public String board(@AuthenticationPrincipal UserPrincipal user, Model model) {
        ReceptionDashboardResponse dashboard = receptionService.dashboard();

        // Oteldeki misafirlerin toplam bakiyesi (konaklama + ek hizmetler)
        BigDecimal inHouseTotal = dashboard.inHouse().stream()
                .map(ReservationResponse::grandTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Döviz kuru: Frankfurter erişilemezse pano yine de açılsın (kur bölümü gizlenir)
        CurrencyRatesResponse rates = null;
        try {
            rates = currencyService.getRates();
        } catch (ExternalServiceException ignored) {
            // şablonda th:if="${rates != null}" ile kontrol ediliyor
        }

        // Model: şablona gönderilen veriler. Şablonda ${dashboard}, ${rooms} ... diye erişilir.
        model.addAttribute("dashboard", dashboard);
        model.addAttribute("rooms", roomService.findAll(null));
        model.addAttribute("inHouseTotal", inHouseTotal);
        model.addAttribute("rates", rates);
        if (rates != null && rates.rates().containsKey("EUR")) {
            BigDecimal eurRate = rates.rates().get("EUR");                       // 1 TRY = 0.018 EUR
            model.addAttribute("eurRate", eurRate);
            model.addAttribute("tryPerEur", BigDecimal.ONE.divide(eurRate, 2, RoundingMode.HALF_UP));   // 1 EUR = 55.08 TRY
        }
        model.addAttribute("dateLabel", dashboard.date().format(DateTimeFormatter.ofPattern("d MMMM yyyy, EEEE", TR)));
        model.addAttribute("generatedAt", LocalDateTime.now());
        model.addAttribute("userName", user.getFullName());
        model.addAttribute("userRole", user.getRole() == com.hotel.backend.entity.Role.ADMIN ? "Yönetici" : "Resepsiyon");

        return "reception/board";   // -> src/main/resources/templates/reception/board.html
    }
}
