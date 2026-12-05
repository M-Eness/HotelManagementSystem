package com.hotel.backend.dto.room;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.util.List;

/** Admin'in oda tipi eklerken / güncellerken gönderdiği veri. */
public record RoomTypeRequest(
        @NotBlank(message = "Oda tipi adı zorunludur.")
        @Size(max = 60, message = "Ad en fazla 60 karakter olabilir.")
        String name,

        @Size(max = 1000, message = "Kısa açıklama en fazla 1000 karakter olabilir.")
        String description,

        @Size(max = 4000, message = "Detaylı açıklama en fazla 4000 karakter olabilir.")
        String longDescription,

        @NotNull(message = "Gecelik fiyat zorunludur.")
        @DecimalMin(value = "0.01", message = "Fiyat 0'dan büyük olmalıdır.")
        @Digits(integer = 8, fraction = 2, message = "Fiyat en fazla 2 ondalık basamaklı olmalıdır.")
        BigDecimal pricePerNight,

        @NotNull(message = "Kapasite zorunludur.")
        @Min(value = 1, message = "Kapasite en az 1 olmalıdır.")
        @Max(value = 10, message = "Kapasite en fazla 10 olabilir.")
        Integer capacity,

        @Min(value = 5, message = "Oda büyüklüğü en az 5 m² olmalıdır.")
        @Max(value = 1000, message = "Oda büyüklüğü en fazla 1000 m² olabilir.")
        Integer sizeSqm,

        @Size(max = 80, message = "Yatak tipi en fazla 80 karakter olabilir.")
        String bedType,

        @Size(max = 80, message = "Manzara en fazla 80 karakter olabilir.")
        String viewType,

        @Size(max = 500, message = "Görsel adresi en fazla 500 karakter olabilir.")
        @Pattern(regexp = "^$|^https?://.+", message = "Görsel adresi http:// veya https:// ile başlamalıdır.")
        String imageUrl,

        /* List<@Pattern ...>: kurallar listenin her ELEMANINA ayrı ayrı uygulanır (container element validation) */
        @Size(max = 12, message = "En fazla 12 galeri görseli eklenebilir.")
        List<@Pattern(regexp = "^https?://.{3,490}$", message = "Galeri adresleri http:// veya https:// ile başlamalıdır.") String> images,

        @Size(max = 30, message = "En fazla 30 olanak eklenebilir.")
        List<@NotBlank @Size(max = 80, message = "Bir olanak en fazla 80 karakter olabilir.") String> amenities
) {
}
