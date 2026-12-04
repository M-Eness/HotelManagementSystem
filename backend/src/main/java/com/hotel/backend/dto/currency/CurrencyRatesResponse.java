package com.hotel.backend.dto.currency;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Map;

/**
 * React'e dönen kur bilgisi. "1 TRY = 0.018155 EUR" şeklinde okunur.
 * stale=true ise Frankfurter'a şu an ulaşılamıyor, son bilinen kurlar gösteriliyor demektir.
 */
public record CurrencyRatesResponse(
        String base,
        LocalDate date,            // kurların ait olduğu gün (Frankfurter'ın verdiği)
        Map<String, BigDecimal> rates,
        Instant fetchedAt,         // bizim Frankfurter'dan en son çektiğimiz an
        boolean stale
) {
}
