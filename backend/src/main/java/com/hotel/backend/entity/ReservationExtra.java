package com.hotel.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Reservation ile Extra arasındaki çoka-çok ilişkinin ara tablosu.
 * Basit @ManyToMany yerine ayrı entity kullanıldı, çünkü ilişkinin kendine ait
 * alanları var: adet, o anki birim fiyat ve eklenme zamanı.
 */
@Entity
@Table(name = "reservation_extras")
@Getter
@Setter
@NoArgsConstructor
public class ReservationExtra {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reservation_id", nullable = false)
    private Reservation reservation;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "extra_id", nullable = false)
    private Extra extra;

    @Column(nullable = false)
    private Integer quantity = 1;

    /** Hizmet fiyatı ileride değişse bile faturanın doğru kalması için eklenme anındaki fiyat saklanır. */
    @Column(name = "unit_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal unitPrice;

    @CreationTimestamp
    @Column(name = "added_at", nullable = false, updatable = false)
    private LocalDateTime addedAt;

    public ReservationExtra(Extra extra, Integer quantity) {
        this.extra = extra;
        this.quantity = quantity;
        this.unitPrice = extra.getPrice();
    }
}
