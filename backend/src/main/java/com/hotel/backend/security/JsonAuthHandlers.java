package com.hotel.backend.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hotel.backend.exception.ApiError;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * Security filtre zincirinde reddedilen API istekleri için JSON cevap üretir.
 * (Bu hatalar controller'a ulaşmadan olduğu için GlobalExceptionHandler bunları göremez.)
 *  - 401 Unauthorized: kimliği bilinmiyor (token yok / geçersiz)
 *  - 403 Forbidden:    kimliği biliniyor ama yetkisi yok (ör. GUEST admin adresine gidiyor)
 */
@Component
@RequiredArgsConstructor
public class JsonAuthHandlers implements AuthenticationEntryPoint, AccessDeniedHandler {

    private final ObjectMapper objectMapper;

    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response,
                         org.springframework.security.core.AuthenticationException ex) throws IOException {
        write(response, request, HttpStatus.UNAUTHORIZED, "Bu işlem için giriş yapmalısınız.");
    }

    @Override
    public void handle(HttpServletRequest request, HttpServletResponse response,
                       org.springframework.security.access.AccessDeniedException ex) throws IOException {
        write(response, request, HttpStatus.FORBIDDEN, "Bu işlem için yetkiniz yok.");
    }

    private void write(HttpServletResponse response, HttpServletRequest request,
                       HttpStatus status, String message) throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        objectMapper.writeValue(response.getOutputStream(),
                ApiError.of(status.value(), status.getReasonPhrase(), message, request.getRequestURI()));
    }
}
