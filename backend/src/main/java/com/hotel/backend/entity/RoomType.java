package com.hotel.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "room_types")
@Getter
@Setter
@NoArgsConstructor
public class RoomType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 60)
    private String name;

    @Column(length = 1000)
    private String description;

    /** Gecelik fiyat, TRY cinsinden. Diğer para birimleri Frankfurter API ile hesaplanır. */
    @Column(name = "price_per_night", nullable = false, precision = 10, scale = 2)
    private BigDecimal pricePerNight;

    /** Maksimum kişi sayısı. */
    @Column(nullable = false)
    private Integer capacity;

    /** Kapak görseli (kartlarda ve listelerde gösterilen ana görsel). */
    @Column(name = "image_url", length = 500)
    private String imageUrl;

    /** Detay sayfasındaki uzun açıklama (paragraflar boş satırla ayrılır). */
    @Column(name = "long_description", length = 4000)
    private String longDescription;

    /** Oda büyüklüğü (m²) */
    @Column(name = "size_sqm")
    private Integer sizeSqm;

    @Column(name = "bed_type", length = 80)
    private String bedType;

    /** Manzara. Sütun adı "view" değil: VIEW, MySQL'de ayrılmış (reserved) bir kelimedir. */
    @Column(name = "view_type", length = 80)
    private String viewType;

    /**
     * Galeri görselleri (kapak hariç ek görseller).
     * @ElementCollection: entity olmayan basit değerlerin (String) listesi. Hibernate bunun için ayrı bir
     * tablo (room_type_images) oluşturur; her satır: room_type_id + sort_order + image_url.
     * @OrderColumn: listenin sırası veritabanında korunur (galeri sırası önemli).
     */
    @ElementCollection
    @CollectionTable(name = "room_type_images", joinColumns = @JoinColumn(name = "room_type_id"))
    @OrderColumn(name = "sort_order")
    @Column(name = "image_url", length = 500, nullable = false)
    private List<String> images = new ArrayList<>();

    /** Oda olanakları: "Yağmur duşu", "Nespresso makinesi" ... (room_type_amenities tablosu) */
    @ElementCollection
    @CollectionTable(name = "room_type_amenities", joinColumns = @JoinColumn(name = "room_type_id"))
    @OrderColumn(name = "sort_order")
    @Column(name = "amenity", length = 80, nullable = false)
    private List<String> amenities = new ArrayList<>();

    /** Bir oda tipine ait birden çok fiziksel oda vardır (1-N). */
    @OneToMany(mappedBy = "roomType")
    private List<Room> rooms = new ArrayList<>();

    public RoomType(String name, String description, BigDecimal pricePerNight, Integer capacity, String imageUrl) {
        this.name = name;
        this.description = description;
        this.pricePerNight = pricePerNight;
        this.capacity = capacity;
        this.imageUrl = imageUrl;
    }
}
