package com.hotel.backend.dto.extra;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

/** Admin'in ek hizmet eklerken / güncellerken gönderdiği veri. active boşsa true kabul edilir. */
public record ExtraRequest(
        @NotBlank(message = "Hizmet adı zorunludur.")
        @Size(max = 80, message = "Hizmet adı en fazla 80 karakter olabilir.")
        String name,

        @Size(max = 500, message = "Açıklama en fazla 500 karakter olabilir.")
        String description,

        @NotNull(message = "Fiyat zorunludur.")
        @DecimalMin(value = "0.00", message = "Fiyat negatif olamaz.")
        @Digits(integer = 8, fraction = 2, message = "Fiyat en fazla 2 ondalık basamaklı olmalıdır.")
        BigDecimal price,

        Boolean active
) {
}
