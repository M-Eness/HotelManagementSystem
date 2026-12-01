package com.hotel.backend.exception;

/** İş kuralı ihlali (ör. çıkış tarihi girişten önce) -> HTTP 400. */
public class BusinessException extends RuntimeException {
    public BusinessException(String message) {
        super(message);
    }
}
