package com.hotel.backend.dto.room;

import com.hotel.backend.entity.RoomStatus;
import jakarta.validation.constraints.*;

/** Admin'in oda eklerken / güncellerken gönderdiği veri. status boş bırakılırsa AVAILABLE olur. */
public record RoomRequest(
        @NotBlank(message = "Oda numarası zorunludur.")
        @Size(max = 10, message = "Oda numarası en fazla 10 karakter olabilir.")
        String roomNumber,

        @NotNull(message = "Kat bilgisi zorunludur.")
        @Min(value = 0, message = "Kat 0 veya daha büyük olmalıdır.")
        @Max(value = 100, message = "Kat en fazla 100 olabilir.")
        Integer floor,

        @NotNull(message = "Oda tipi seçilmelidir.")
        Long roomTypeId,

        RoomStatus status
) {
}
