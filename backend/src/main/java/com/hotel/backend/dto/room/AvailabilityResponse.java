package com.hotel.backend.dto.room;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Müsaitlik aramasının her oda tipi için sonucu:
 * "Deluxe Oda: 2 boş oda var, 3 gece, toplam 11.400 TL"
 */
public record AvailabilityResponse(
        RoomTypeResponse roomType,
        int availableRooms,
        LocalDate checkIn,
        LocalDate checkOut,
        long nights,
        BigDecimal totalPrice
) {
}
