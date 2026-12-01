package com.hotel.backend.exception;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Tüm hata cevaplarının ortak JSON formatı. React tarafı hataları hep bu şekilde okuyacak:
 * { "timestamp": ..., "status": 404, "error": "Not Found", "message": "...", "path": "/api/...", "fieldErrors": {...} }
 */
@JsonInclude(JsonInclude.Include.NON_NULL)   // fieldErrors null ise JSON'a yazılmaz
public record ApiError(
        LocalDateTime timestamp,
        int status,
        String error,
        String message,
        String path,
        Map<String, String> fieldErrors
) {
    public static ApiError of(int status, String error, String message, String path) {
        return new ApiError(LocalDateTime.now(), status, error, message, path, null);
    }
}
