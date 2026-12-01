package com.hotel.backend.controller.api;

import com.hotel.backend.dto.auth.AuthResponse;
import com.hotel.backend.dto.auth.LoginRequest;
import com.hotel.backend.dto.auth.RegisterRequest;
import com.hotel.backend.dto.auth.UserResponse;
import com.hotel.backend.security.UserPrincipal;
import com.hotel.backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/**
 * Kimlik doğrulama uç noktaları.
 * Controller ince tutulur: isteği alır, doğrular (@Valid), işi servise devreder, cevabı döndürür.
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /** POST /api/auth/register  -> 201 Created + token */
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    /** POST /api/auth/login  -> 200 OK + token */
    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    /** GET /api/auth/me  -> token sahibinin bilgileri (token zorunlu) */
    @GetMapping("/me")
    public UserResponse me(@AuthenticationPrincipal UserPrincipal principal) {
        return authService.getUser(principal.getId());
    }
}
