package com.hotel.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "reservations")
@Getter
@Setter
@NoArgsConstructor
public class Reservation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Rezervasyonu yapan misafir (N-1). */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /** Rezerve edilen oda (N-1). */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

    @Column(name = "check_in_date", nullable = false)
    private LocalDate checkInDate;

    /** Çıkış günü; o gece konaklamaya dahil değildir: [checkIn, checkOut) */
    @Column(name = "check_out_date", nullable = false)
    private LocalDate checkOutDate;

    @Column(name = "guest_count", nullable = false)
    private Integer guestCount;

    /** Rezervasyon anındaki konaklama tutarı (gece sayısı x gecelik fiyat), TRY. */
    @Column(name = "total_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalPrice;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ReservationStatus status = ReservationStatus.CONFIRMED;

    @Column(name = "checked_in_at")
    private LocalDateTime checkedInAt;

    @Column(name = "checked_out_at")
    private LocalDateTime checkedOutAt;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * Rezervasyona eklenen ek hizmetler. Reservation <-> Extra arasındaki
     * çoka-çok ilişkinin ara tablosu (reservation_extras). Rezervasyon silinirse bunlar da silinir.
     */
    @OneToMany(mappedBy = "reservation", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ReservationExtra> extras = new ArrayList<>();

    /** Konaklama sonrası bırakılan yorum (1-1, opsiyonel). */
    @OneToOne(mappedBy = "reservation", cascade = CascadeType.REMOVE)
    private Review review;

    /** İlişkinin iki tarafını da tutarlı tutan yardımcı metot. */
    public void addExtra(ReservationExtra extra) {
        extras.add(extra);
        extra.setReservation(this);
    }
}
