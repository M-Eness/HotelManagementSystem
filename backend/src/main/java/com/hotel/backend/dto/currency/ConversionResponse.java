package com.hotel.backend.dto.currency;

import java.math.BigDecimal;
import java.time.LocalDate;

/** Tek bir tutarın dönüşümü: 2500 TRY = 45.39 EUR (kur 0.018155, 2026-12-04) */
public record ConversionResponse(
        BigDecimal amount,
        String from,
        String to,
        BigDecimal rate,
        BigDecimal converted,
        LocalDate rateDate,
        boolean stale
) {
}
