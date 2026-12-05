package com.hotel.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * Misafir yorumu. Her rezervasyon için en fazla bir yorum yazılabilir (1-1)
 * ve yalnızca CHECKED_OUT durumundaki rezervasyonlara izin verilir (servis katmanında kontrol edilecek).
 * Yorumu yazan kullanıcı ve oda tipi rezervasyon üzerinden bulunur (veri tekrarı yok).
 */
@Entity
@Table(name = "reviews")
@Getter
@Setter
@NoArgsConstructor
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reservation_id", nullable = false, unique = true)
    private Reservation reservation;

    /** 1-5 arası puan. */
    @Column(nullable = false)
    private Integer rating;

    @Column(length = 1000)
    private String comment;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /** Misafir yorumunu düzenlediyse son düzenleme zamanı; hiç düzenlenmediyse null. */
    @Column(name = "edited_at")
    private LocalDateTime editedAt;

    public Review(Reservation reservation, Integer rating, String comment) {
        this.reservation = reservation;
        this.rating = rating;
        this.comment = comment;
    }
}
