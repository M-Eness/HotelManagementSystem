package com.hotel.backend.dto.room;

import com.hotel.backend.entity.RoomType;

import java.math.BigDecimal;

/**
 * Oda tipinin dışarıya gösterilen hâli.
 * roomCount ve averageRating entity'de alan olarak yok; serviste hesaplanıp eklenir.
 */
public record RoomTypeResponse(
        Long id,
        String name,
        String description,
        BigDecimal pricePerNight,
        Integer capacity,
        String imageUrl,
        long roomCount,
        Double averageRating
) {
    public static RoomTypeResponse from(RoomType rt, long roomCount, Double averageRating) {
        // Ortalama puanı 1 ondalığa yuvarla (4.333 -> 4.3); hiç yorum yoksa null
        Double rounded = averageRating == null ? null : Math.round(averageRating * 10) / 10.0;
        return new RoomTypeResponse(rt.getId(), rt.getName(), rt.getDescription(), rt.getPricePerNight(),
                rt.getCapacity(), rt.getImageUrl(), roomCount, rounded);
    }
}
