package com.hotel.backend.dto.room;

import com.hotel.backend.entity.RoomStatus;
import jakarta.validation.constraints.NotNull;

/** Sadece oda durumunu değiştirmek için (ör. CLEANING -> AVAILABLE). */
public record RoomStatusRequest(
        @NotNull(message = "Durum zorunludur.")
        RoomStatus status
) {
}
