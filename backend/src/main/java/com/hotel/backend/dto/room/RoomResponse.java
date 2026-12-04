package com.hotel.backend.dto.room;

import com.hotel.backend.entity.Room;
import com.hotel.backend.entity.RoomStatus;

/** Odanın dışarıya gösterilen hâli. Oda tipinin tamamı yerine sadece id ve adı veriliyor. */
public record RoomResponse(
        Long id,
        String roomNumber,
        Integer floor,
        RoomStatus status,
        Long roomTypeId,
        String roomTypeName
) {
    public static RoomResponse from(Room room) {
        return new RoomResponse(room.getId(), room.getRoomNumber(), room.getFloor(), room.getStatus(),
                room.getRoomType().getId(), room.getRoomType().getName());
    }
}
