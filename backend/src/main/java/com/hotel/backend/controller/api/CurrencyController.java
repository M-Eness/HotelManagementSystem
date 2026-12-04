package com.hotel.backend.controller.api;

import com.hotel.backend.dto.currency.ConversionResponse;
import com.hotel.backend.dto.currency.CurrencyRatesResponse;
import com.hotel.backend.service.CurrencyService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;

/**
 * Döviz uç noktaları (herkese açık). React tarafı kurları bir kez çekip
 * tüm fiyatları tarayıcıda çevirir; böylece her fiyat için ayrı istek atılmaz.
 */
@RestController
@RequestMapping("/api/currency")
@RequiredArgsConstructor
public class CurrencyController {

    private final CurrencyService currencyService;

    /** GET /api/currency/rates  -> {"base":"TRY","rates":{"TRY":1,"EUR":0.018,...},...} */
    @GetMapping("/rates")
    public CurrencyRatesResponse rates() {
        return currencyService.getRates();
    }

    /** GET /api/currency/convert?amount=2500&to=EUR */
    @GetMapping("/convert")
    public ConversionResponse convert(@RequestParam BigDecimal amount, @RequestParam String to) {
        return currencyService.convert(amount, to);
    }
}
