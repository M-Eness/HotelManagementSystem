package com.hotel.backend.entity;

/** Rezervasyonun yaşam döngüsü: CONFIRMED -> CHECKED_IN -> CHECKED_OUT (veya CANCELLED). */
public enum ReservationStatus {
    CONFIRMED,
    CHECKED_IN,
    CHECKED_OUT,
    CANCELLED
}
