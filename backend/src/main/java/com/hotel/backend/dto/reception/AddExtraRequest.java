package com.hotel.backend.dto.reception;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** Resepsiyonun bir rezervasyona ek hizmet eklemesi: hangi hizmet, kaç adet. */
public record AddExtraRequest(
        @NotNull(message = "Hizmet seçilmelidir.")
        Long extraId,

        @NotNull(message = "Adet zorunludur.")
        @Min(value = 1, message = "Adet en az 1 olmalıdır.")
        @Max(value = 50, message = "Adet en fazla 50 olabilir.")
        Integer quantity
) {
}
