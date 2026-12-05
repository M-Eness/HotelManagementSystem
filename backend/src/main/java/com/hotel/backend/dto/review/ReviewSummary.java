package com.hotel.backend.dto.review;

import com.hotel.backend.entity.Review;

import java.time.LocalDateTime;

/** Rezervasyon cevabının içinde misafirin kendi yorumunun özeti ("Rezervasyonlarım"da göstermek ve düzenlemek için). */
public record ReviewSummary(Long id, Integer rating, String comment, LocalDateTime createdAt, LocalDateTime editedAt) {

    public static ReviewSummary from(Review review) {
        return review == null ? null
                : new ReviewSummary(review.getId(), review.getRating(), review.getComment(),
                        review.getCreatedAt(), review.getEditedAt());
    }
}
