package com.hotel.backend.entity;

/** Rezervasyonun yaşam döngüsü: CONFIRMED -> CHECKED_IN -> CHECKED_OUT (veya CANCELLED). */
public enum ReservationStatus {
    CONFIRMED("Onaylandı"),
    CHECKED_IN("Otelde"),
    CHECKED_OUT("Çıkış yaptı"),
    CANCELLED("İptal");

    /** Arayüzde gösterilecek Türkçe ad. */
    private final String label;

    ReservationStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
