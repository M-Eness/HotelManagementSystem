package com.hotel.backend.service;

import com.hotel.backend.client.FrankfurterClient;
import com.hotel.backend.client.FrankfurterResponse;
import com.hotel.backend.dto.currency.ConversionResponse;
import com.hotel.backend.dto.currency.CurrencyRatesResponse;
import com.hotel.backend.exception.BusinessException;
import com.hotel.backend.exception.ExternalServiceException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Döviz kurları: Frankfurter'dan çeker, önbellekte tutar, hata olursa son bilinen kurlarla devam eder.
 *
 * Neden önbellek?
 *  - Frankfurter kurları günde bir kez günceller; her sayfa açılışında dışarıya istek atmak gereksiz ve yavaş.
 *  - Dış servise bağımlılığı azaltır (rate limit, ağ gecikmesi).
 *
 * Akış:
 *   önbellek taze (TTL dolmamış)   -> önbellekten dön
 *   önbellek eski / boş            -> Frankfurter'dan çek, önbelleği güncelle
 *   Frankfurter hata verdi:
 *       önbellekte eski veri var   -> eski veriyi "stale=true" işaretiyle dön (uygulama çalışmaya devam eder)
 *       önbellek boş               -> 503 Service Unavailable
 */
@Slf4j
@Service
public class CurrencyService {

    private final FrankfurterClient client;
    private final String base;
    private final List<String> targets;
    private final Duration cacheTtl;

    /** Spring bean'leri varsayılan olarak tektir (singleton); bu alan tüm istekler arasında paylaşılır. */
    private volatile CurrencyRatesResponse cache;

    public CurrencyService(FrankfurterClient client,
                           @Value("${app.currency.base}") String base,
                           @Value("${app.currency.targets}") List<String> targets,
                           @Value("${app.currency.cache-ttl}") Duration cacheTtl) {
        this.client = client;
        this.base = base;
        this.targets = targets;
        this.cacheTtl = cacheTtl;
    }

    public CurrencyRatesResponse getRates() {
        CurrencyRatesResponse current = cache;
        if (current != null && current.fetchedAt().plus(cacheTtl).isAfter(Instant.now())) {
            return current;   // taze önbellek
        }
        return refresh();
    }

    /**
     * synchronized: Önbellek boşken aynı anda 50 istek gelirse 50'si birden Frankfurter'a gitmesin;
     * biri çeksin, diğerleri bekleyip onun sonucunu kullansın.
     */
    private synchronized CurrencyRatesResponse refresh() {
        CurrencyRatesResponse current = cache;
        if (current != null && current.fetchedAt().plus(cacheTtl).isAfter(Instant.now())) {
            return current;   // biz beklerken başka bir thread zaten güncellemiş
        }
        try {
            FrankfurterResponse response = client.fetchLatest(base, targets);
            if (response == null || response.rates() == null || response.rates().isEmpty()) {
                throw new RestClientException("Frankfurter boş cevap döndü");
            }
            Map<String, BigDecimal> rates = new LinkedHashMap<>();
            rates.put(base, BigDecimal.ONE);          // 1 TRY = 1 TRY (arayüzde para birimi listesi için)
            rates.putAll(response.rates());
            cache = new CurrencyRatesResponse(base, response.date(), rates, Instant.now(), false);
            log.info("Döviz kurları güncellendi ({}): {}", response.date(), response.rates());
            return cache;
        } catch (RestClientException ex) {
            if (current != null) {
                log.warn("Frankfurter'a ulaşılamadı, son bilinen kurlar kullanılıyor: {}", ex.getMessage());
                return new CurrencyRatesResponse(current.base(), current.date(), current.rates(),
                        current.fetchedAt(), true);
            }
            log.error("Frankfurter'a ulaşılamadı ve önbellekte kur yok: {}", ex.getMessage());
            throw new ExternalServiceException("Döviz kurları şu an alınamıyor. Fiyatlar TL olarak gösterilebilir.", ex);
        }
    }

    /** TRY tutarını hedef para birimine çevirir (2 ondalık, yarım yukarı yuvarlama). */
    public ConversionResponse convert(BigDecimal amount, String to) {
        if (amount == null || amount.signum() < 0) {
            throw new BusinessException("Tutar 0 veya pozitif olmalıdır.");
        }
        String target = to.trim().toUpperCase();
        CurrencyRatesResponse rates = getRates();
        BigDecimal rate = rates.rates().get(target);
        if (rate == null) {
            throw new BusinessException("Desteklenmeyen para birimi: " + target + ". Desteklenenler: " + rates.rates().keySet());
        }
        BigDecimal converted = amount.multiply(rate).setScale(2, RoundingMode.HALF_UP);
        return new ConversionResponse(amount, rates.base(), target, rate, converted, rates.date(), rates.stale());
    }
}
