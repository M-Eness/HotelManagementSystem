package com.hotel.backend.dto.auth;

/** Login / register sonrası React'e dönen cevap: token + kullanıcı bilgisi. */
public record AuthResponse(String token, String tokenType, long expiresInMs, UserResponse user) {

    public static AuthResponse bearer(String token, long expiresInMs, UserResponse user) {
        return new AuthResponse(token, "Bearer", expiresInMs, user);
    }
}
