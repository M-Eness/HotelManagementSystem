package com.hotel.backend.dto.room;

import com.hotel.backend.entity.RoomType;

import java.math.BigDecimal;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/**
 * Oda tipinin dışarıya gösterilen hâli.
 * roomCount ve averageRating entity'de alan olarak yok; serviste hesaplanıp eklenir.
 * gallery: kapak görseli + galeri görselleri (tekrarsız, sıralı); arayüzdeki galeri bunu kullanır.
 */
public record RoomTypeResponse(
        Long id,
        String name,
        String description,
        String longDescription,
        BigDecimal pricePerNight,
        Integer capacity,
        Integer sizeSqm,
        String bedType,
        String viewType,
        String imageUrl,
        List<String> images,
        List<String> gallery,
        List<String> amenities,
        long roomCount,
        Double averageRating
) {
    public static RoomTypeResponse from(RoomType rt, long roomCount, Double averageRating) {
        // Ortalama puanı 1 ondalığa yuvarla (4.333 -> 4.3); hiç yorum yoksa null
        Double rounded = averageRating == null ? null : Math.round(averageRating * 10) / 10.0;

        // LinkedHashSet: ekleme sırasını korur ve tekrarları atar
        Set<String> gallery = new LinkedHashSet<>();
        if (rt.getImageUrl() != null) {
            gallery.add(rt.getImageUrl());
        }
        gallery.addAll(rt.getImages());

        return new RoomTypeResponse(rt.getId(), rt.getName(), rt.getDescription(), rt.getLongDescription(),
                rt.getPricePerNight(), rt.getCapacity(), rt.getSizeSqm(), rt.getBedType(), rt.getViewType(),
                rt.getImageUrl(), List.copyOf(rt.getImages()), List.copyOf(gallery), List.copyOf(rt.getAmenities()),
                roomCount, rounded);
    }
}
