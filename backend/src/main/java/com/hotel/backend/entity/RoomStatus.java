package com.hotel.backend.entity;

/** Odanın fiziksel (anlık) durumu. Tarih bazlı müsaitlik rezervasyonlardan hesaplanır. */
public enum RoomStatus {
    AVAILABLE("Müsait"),
    OCCUPIED("Dolu"),
    CLEANING("Temizleniyor"),
    MAINTENANCE("Bakımda");     // Bakımdaki odalar müsaitlik aramasında listelenmez

    /** Arayüzde gösterilecek Türkçe ad. JSON'da ve veritabanında yine AVAILABLE gibi sabit ad kullanılır. */
    private final String label;

    RoomStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
