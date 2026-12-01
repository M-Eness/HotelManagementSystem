package com.hotel.backend.entity;

/** Odanın fiziksel (anlık) durumu. Tarih bazlı müsaitlik rezervasyonlardan hesaplanır. */
public enum RoomStatus {
    AVAILABLE,
    OCCUPIED,
    CLEANING,
    MAINTENANCE     // Bakımdaki odalar müsaitlik aramasında listelenmez
}
