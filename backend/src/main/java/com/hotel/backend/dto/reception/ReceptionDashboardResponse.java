package com.hotel.backend.dto.reception;

import com.hotel.backend.dto.reservation.ReservationResponse;
import com.hotel.backend.entity.RoomStatus;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * Resepsiyonun günlük özeti. Hem React resepsiyon paneli hem de (Adım 5'te) Thymeleaf panosu bunu kullanacak.
 */
public record ReceptionDashboardResponse(
        LocalDate date,
        List<ReservationResponse> arrivals,      // bugün giriş yapması beklenenler
        List<ReservationResponse> departures,    // bugün (veya gecikmiş) çıkış yapması beklenenler
        List<ReservationResponse> inHouse,       // şu an otelde konaklayanlar
        Map<RoomStatus, Long> roomStatusCounts,  // AVAILABLE: 6, OCCUPIED: 2 ...
        long totalRooms,
        int occupancyPercent                     // doluluk oranı
) {
}
