package com.hotel.backend.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;

/**
 * JWT üretir ve doğrular.
 * Token = header.payload.signature  (Base64 ile kodlanmış 3 parça)
 *  - payload: kimin (sub = e-posta), rolü, ne zaman üretildi, ne zaman bitecek
 *  - signature: payload'ın gizli anahtarla HMAC-SHA imzası -> içerik değiştirilirse imza tutmaz
 * Payload şifreli DEĞİLDİR (herkes okuyabilir), sadece değiştirilemez. Bu yüzden içine şifre konmaz.
 */
@Service
public class JwtService {

    private final SecretKey signingKey;
    private final long expirationMs;

    // @Value: application.properties'teki değeri enjekte eder
    public JwtService(@Value("${app.jwt.secret}") String secret,
                      @Value("${app.jwt.expiration-ms}") long expirationMs) {
        this.signingKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
        this.expirationMs = expirationMs;
    }

    public String generateToken(UserPrincipal user) {
        Date now = new Date();
        return Jwts.builder()
                .subject(user.getEmail())
                .claim("uid", user.getId())
                .claim("role", user.getRole().name())
                .issuedAt(now)
                .expiration(new Date(now.getTime() + expirationMs))
                .signWith(signingKey)
                .compact();
    }

    /**
     * Token'ı doğrular ve içindeki e-postayı döndürür.
     * İmza bozuksa, süresi dolmuşsa veya format yanlışsa JwtException fırlatır.
     */
    public String validateAndGetEmail(String token) throws JwtException {
        Claims claims = Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
        return claims.getSubject();
    }

    public long getExpirationMs() {
        return expirationMs;
    }
}
