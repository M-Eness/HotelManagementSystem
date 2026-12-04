package com.hotel.backend.controller.web;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Thymeleaf login sayfası.
 * Sadece sayfayı GÖSTERİR; form gönderildiğinde (POST /login) şifre kontrolünü
 * Spring Security'nin kendi filtresi yapar (SecurityConfig -> formLogin).
 */
@Controller   // @RestController değil: dönen String bir şablon adıdır, JSON değil
public class LoginController {

    /** GET /login -> templates/login.html */
    @GetMapping("/login")
    public String login() {
        return "login";
    }
}
