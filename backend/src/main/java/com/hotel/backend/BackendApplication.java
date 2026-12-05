package com.hotel.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.util.TimeZone;

@SpringBootApplication
public class BackendApplication {

    public static void main(String[] args) {
        // Otel İstanbul'da. AWS sunucuları varsayılan olarak UTC saatiyle çalışır; o zaman gece 00:00-03:00
        // arasında LocalDate.now() "dün"ü döndürür ve bugünkü girişler / müsaitlik yanlış hesaplanır.
        // Uygulamanın saat dilimini sunucudan bağımsız olarak İstanbul'a sabitliyoruz.
        TimeZone.setDefault(TimeZone.getTimeZone("Europe/Istanbul"));
        SpringApplication.run(BackendApplication.class, args);
    }

}
