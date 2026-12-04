package com.hotel.backend.client;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;

/**
 * Frankfurter API'nin döndürdüğü JSON'un Java karşılığı:
 * {"amount":1.0,"base":"TRY","date":"2026-12-04","rates":{"EUR":0.018155,"GBP":0.015143,"USD":0.019609}}
 * Jackson alan adlarını eşleştirerek bu record'u otomatik doldurur.
 */
public record FrankfurterResponse(
        BigDecimal amount,
        String base,
        LocalDate date,
        Map<String, BigDecimal> rates
) {
}
