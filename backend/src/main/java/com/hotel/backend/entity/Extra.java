package com.hotel.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/** Otelin sunduğu ek hizmetler (kahvaltı, transfer, spa ...). */
@Entity
@Table(name = "extras")
@Getter
@Setter
@NoArgsConstructor
public class Extra {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 80)
    private String name;

    @Column(length = 500)
    private String description;

    /** Birim fiyat */
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    /** Pasif hizmetler yeni rezervasyonlara eklenemez ama geçmiş kayıtlar korunur. */
    @Column(nullable = false)
    private boolean active = true;

    public Extra(String name, String description, BigDecimal price) {
        this.name = name;
        this.description = description;
        this.price = price;
    }
}
