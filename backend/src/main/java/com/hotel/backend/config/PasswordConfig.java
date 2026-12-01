package com.hotel.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Şifre hash'leme bean'i. Ayrı bir @Configuration sınıfında tanımlandı ki
 * hem DataInitializer hem de (bir sonraki adımda) SecurityConfig ve AuthService aynı bean'i enjekte edebilsin.
 */
@Configuration
public class PasswordConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
