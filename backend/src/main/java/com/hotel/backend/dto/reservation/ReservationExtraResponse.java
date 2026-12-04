package com.hotel.backend.dto.reservation;

import com.hotel.backend.entity.ReservationExtra;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** Rezervasyona eklenmiş bir ek hizmet satırı (fatura satırı gibi). */
public record ReservationExtraResponse(
        Long id,
        Long extraId,
        String name,
        Integer quantity,
        BigDecimal unitPrice,
        BigDecimal lineTotal,
        LocalDateTime addedAt
) {
    public static ReservationExtraResponse from(ReservationExtra re) {
        return new ReservationExtraResponse(re.getId(), re.getExtra().getId(), re.getExtra().getName(),
                re.getQuantity(), re.getUnitPrice(),
                re.getUnitPrice().multiply(BigDecimal.valueOf(re.getQuantity())),
                re.getAddedAt());
    }
}
