package com.hotel.backend.dto.room;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

/** Admin'in oda tipi eklerken / güncellerken gönderdiği veri. */
public record RoomTypeRequest(
        @NotBlank(message = "Oda tipi adı zorunludur.")
        @Size(max = 60, message = "Ad en fazla 60 karakter olabilir.")
        String name,

        @Size(max = 1000, message = "Açıklama en fazla 1000 karakter olabilir.")
        String description,

        @NotNull(message = "Gecelik fiyat zorunludur.")
        @DecimalMin(value = "0.01", message = "Fiyat 0'dan büyük olmalıdır.")
        @Digits(integer = 8, fraction = 2, message = "Fiyat en fazla 2 ondalık basamaklı olmalıdır.")
        BigDecimal pricePerNight,

        @NotNull(message = "Kapasite zorunludur.")
        @Min(value = 1, message = "Kapasite en az 1 olmalıdır.")
        @Max(value = 10, message = "Kapasite en fazla 10 olabilir.")
        Integer capacity,

        @Size(max = 500, message = "Görsel adresi en fazla 500 karakter olabilir.")
        @Pattern(regexp = "^$|^https?://.+", message = "Görsel adresi http:// veya https:// ile başlamalıdır.")
        String imageUrl
) {
}
