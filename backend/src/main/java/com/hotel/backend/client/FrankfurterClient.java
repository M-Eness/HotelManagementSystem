package com.hotel.backend.client;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.time.Duration;
import java.util.List;

/**
 * Frankfurter API'ye HTTP isteği atan sınıf. Sadece "dış dünyayla konuşmak" ile ilgilenir;
 * önbellek, hata toleransı gibi kararlar CurrencyService'te verilir (tek sorumluluk ilkesi).
 *
 * RestClient: Spring 6.1 ile gelen, senkron HTTP istemcisi (eski RestTemplate'in modern hâli).
 */
@Component
public class FrankfurterClient {

    private final RestClient restClient;

    public FrankfurterClient(@Value("${app.currency.base-url}") String baseUrl) {
        // Zaman aşımı: dış servis yanıt vermezse isteğimiz sonsuza kadar beklemesin
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(3));
        factory.setReadTimeout(Duration.ofSeconds(5));

        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(factory)
                .build();
    }

    /**
     * GET {baseUrl}/latest?base=TRY&symbols=EUR,USD,GBP
     * Hata durumunda (ağ hatası, 4xx/5xx) RestClientException fırlatır.
     */
    public FrankfurterResponse fetchLatest(String base, List<String> symbols) {
        return restClient.get()
                .uri(uri -> uri.path("/latest")
                        .queryParam("base", base)
                        .queryParam("symbols", String.join(",", symbols))
                        .build())
                .retrieve()                         // 4xx/5xx gelirse exception
                .body(FrankfurterResponse.class);   // JSON -> Java (Jackson)
    }
}
