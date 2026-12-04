package com.hotel.backend.dto.reservation;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

/**
 * Misafirin rezervasyon isteği. Misafir oda NUMARASI değil oda TİPİ seçer;
 * hangi odanın verileceğine sistem karar verir (gerçek otellerde de böyledir).
 * Tarih iş kuralları (geçmiş tarih, ters tarih, max gece) StayDateValidator'da kontrol edilir.
 */
public record ReservationRequest(
        @NotNull(message = "Oda tipi seçilmelidir.")
        Long roomTypeId,

        @NotNull(message = "Giriş tarihi zorunludur.")
        LocalDate checkIn,

        @NotNull(message = "Çıkış tarihi zorunludur.")
        LocalDate checkOut,

        @NotNull(message = "Kişi sayısı zorunludur.")
        @Min(value = 1, message = "En az 1 kişi olmalıdır.")
        @Max(value = 10, message = "En fazla 10 kişi olabilir.")
        Integer guestCount
) {
}
