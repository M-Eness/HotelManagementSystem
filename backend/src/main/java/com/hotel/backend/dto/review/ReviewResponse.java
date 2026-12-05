package com.hotel.backend.dto.review;

import com.hotel.backend.entity.Review;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Yorumun dışarıya gösterilen hâli. Misafirin gizliliği için ad soyad kısaltılır ("Mehmet D.")
 * ve e-posta gibi kişisel bilgiler verilmez.
 */
public record ReviewResponse(
        Long id,
        Integer rating,
        String comment,
        LocalDateTime createdAt,
        LocalDateTime editedAt,
        String guestDisplayName,
        Long reservationId,
        Long roomTypeId,
        String roomTypeName,
        LocalDate stayDate
) {
    public static ReviewResponse from(Review review) {
        var reservation = review.getReservation();
        var type = reservation.getRoom().getRoomType();
        return new ReviewResponse(review.getId(), review.getRating(), review.getComment(), review.getCreatedAt(), review.getEditedAt(),
                shortName(reservation.getUser().getFullName()), reservation.getId(),
                type.getId(), type.getName(), reservation.getCheckInDate());
    }

    /** "Mehmet Demir" -> "Mehmet D." */
    private static String shortName(String fullName) {
        String[] parts = fullName.trim().split("\\s+");
        if (parts.length == 1) {
            return parts[0];
        }
        return parts[0] + " " + parts[parts.length - 1].charAt(0) + ".";
    }
}
